import "server-only";
import { env } from "@/env";
import { createAdminClient } from "@/lib/supabase/admin";

const WHATSAPP_SERVICE_WINDOW_MS = (23 * 60 + 50) * 60_000; // 23h 50m guard inside Meta's 24h window

function resolveSenderEmail(): string {
  return (
    env.RESEND_FROM_EMAIL ||
    process.env.RESEND_FROM_EMAIL ||
    "Fabriclicious Studio <onboarding@resend.dev>"
  );
}

/**
 * Meta Oct 1, 2026 India WhatsApp Billing Guardrail:
 * - Free-form session text inside active 24h customer-service window draws from 1,000 free monthly service replies.
 * - Outside 24h window, send strictly non-promotional pre-approved Utility templates (~₹0.115 vs ₹0.8631 Marketing).
 */
export async function isWithinWhatsAppFreeServiceWindow(
  waId: string
): Promise<boolean> {
  try {
    const admin = createAdminClient();
    const cleanWaId = waId.replace(/\D/g, "");
    const { data } = await admin
      .from("whatsapp_sessions")
      .select("last_inbound_message_at")
      .eq("wa_id", cleanWaId)
      .maybeSingle();

    if (!data?.last_inbound_message_at) return false;
    const elapsed =
      Date.now() - new Date(data.last_inbound_message_at).getTime();
    return elapsed >= 0 && elapsed < WHATSAPP_SERVICE_WINDOW_MS;
  } catch {
    return false;
  }
}

export class OmnichannelDispatcher {
  static async sendWhatsAppTemplate(
    phone: string,
    template: string,
    variables: string[]
  ): Promise<{ success: boolean; messageId?: string }> {
    const cleanPhone = phone.replace(/\D/g, "");
    const url = `https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const parameters = variables.map((v) => ({
      type: "text",
      text: String(v).slice(0, 500),
    }));

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "template",
        template: {
          name: template,
          language: { code: "en" },
          components: [{ type: "body", parameters }],
        },
      }),
    });

    const json = (await res.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
    };
    return {
      success: res.ok,
      messageId: json.messages?.[0]?.id,
    };
  }

  static async sendWhatsAppText(
    phone: string,
    text: string
  ): Promise<{ success: boolean; messageId?: string }> {
    const cleanPhone = phone.replace(/\D/g, "");
    const url = `https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "text",
        text: { body: text.slice(0, 3500) },
      }),
    });

    const json = (await res.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
    };
    return {
      success: res.ok,
      messageId: json.messages?.[0]?.id,
    };
  }

  static async sendWhatsAppSmartUtilityOrSession(params: {
    phone: string;
    freeFormText: string;
    utilityTemplateName: string;
    utilityVariables: string[];
  }) {
    const inFreeWindow = await isWithinWhatsAppFreeServiceWindow(params.phone);
    if (inFreeWindow) {
      return OmnichannelDispatcher.sendWhatsAppText(
        params.phone,
        params.freeFormText
      );
    }
    return OmnichannelDispatcher.sendWhatsAppTemplate(
      params.phone,
      params.utilityTemplateName,
      params.utilityVariables
    );
  }

  static async sendEmail(
    to: string,
    subject: string,
    templateId: string,
    props: Record<string, unknown>,
    idempotencyKey?: string
  ): Promise<{ success: boolean; suppressed?: boolean; messageId?: string }> {
    const admin = createAdminClient();
    const cleanEmail = to.trim().toLowerCase();

    const { data: suppressed } = await admin
      .from("email_suppressions")
      .select("email")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (suppressed) {
      return { success: false, suppressed: true };
    }

    let html = `<p>${subject}</p>`;
    if (templateId === "OrderConfirmationEmail") {
      const { OrderConfirmationEmail } = await import(
        "@/emails/OrderConfirmation"
      );
      const { render } = await import("@react-email/render");
      html = await render(
        OrderConfirmationEmail({
          customer_name: String(props.customer_name || "Valued Maker"),
          order_number: String(props.order_number || "FAB-2026"),
        })
      );
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    };
    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers,
      body: JSON.stringify({
        from: resolveSenderEmail(),
        reply_to: "mithlaenterprises11@gmail.com",
        to: cleanEmail,
        subject,
        html,
      }),
    });

    const json = (await res.json().catch(() => ({}))) as { id?: string };
    return {
      success: res.ok,
      messageId: json.id,
    };
  }
}

export async function drainPendingNotificationOutbox(limit = 10) {
  const admin = createAdminClient();
  const { data: rows } = await admin
    .from("notification_deliveries")
    .select("*")
    .eq("status", "PENDING")
    .lte("next_attempt_at", new Date().toISOString())
    .order("next_attempt_at", { ascending: true })
    .limit(limit);

  if (!rows || rows.length === 0) return { processed: 0 };

  let processed = 0;
  for (const row of rows) {
    try {
      if (row.channel === "email") {
        const payload = (row.payload || {}) as Record<string, unknown>;
        const result = await OmnichannelDispatcher.sendEmail(
          row.recipient,
          `Fabriclicious — Order ${String(payload.order_number || "")} Confirmed`,
          row.template_name,
          payload,
          row.business_key // Deterministic Resend Idempotency-Key!
        );

        if (result.suppressed) {
          await admin
            .from("notification_deliveries")
            .update({ status: "SUPPRESSED", last_error: "Recipient hard-bounced" })
            .eq("id", row.id);
        } else if (result.success) {
          await admin
            .from("notification_deliveries")
            .update({
              status: "SENT",
              provider_message_id: result.messageId || null,
              sent_at: new Date().toISOString(),
            })
            .eq("id", row.id);
        } else {
          throw new Error("Resend HTTP error");
        }
      } else if (
        row.channel === "whatsapp_session" ||
        row.channel === "whatsapp_utility"
      ) {
        const payload = (row.payload || {}) as Record<string, unknown>;
        const res = await OmnichannelDispatcher.sendWhatsAppSmartUtilityOrSession({
          phone: row.recipient,
          freeFormText: String(payload.text || "Your Fabriclicious order has been updated."),
          utilityTemplateName: row.template_name,
          utilityVariables: Array.isArray(payload.variables)
            ? (payload.variables as string[])
            : [],
        });
        if (!res.success) throw new Error("WhatsApp API error");
        await admin
          .from("notification_deliveries")
          .update({
            status: "SENT",
            provider_message_id: res.messageId || null,
            sent_at: new Date().toISOString(),
          })
          .eq("id", row.id);
      }
      processed++;
    } catch (err) {
      const nextAttempts = Number(row.attempts || 0) + 1;
      const backoffSec = Math.min(1800, Math.pow(3, nextAttempts) * 10);
      await admin
        .from("notification_deliveries")
        .update({
          attempts: nextAttempts,
          status: nextAttempts >= 5 ? "FAILED" : "PENDING",
          next_attempt_at: new Date(Date.now() + backoffSec * 1000).toISOString(),
          last_error: err instanceof Error ? err.message : "Delivery failed",
        })
        .eq("id", row.id);
    }
  }

  return { processed };
}
