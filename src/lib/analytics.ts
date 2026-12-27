export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  item_variant?: string;
  item_category?: string;
  price: number;
  quantity: number;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function pushEvent(event: string, payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ecommerce: payload });
}

export function trackViewItem(item: AnalyticsItem) {
  pushEvent("view_item", {
    currency: "INR",
    value: item.price * item.quantity,
    items: [item],
  });
}

export function trackAddToCart(item: AnalyticsItem) {
  pushEvent("add_to_cart", {
    currency: "INR",
    value: item.price,
    items: [item],
  });
}

export function trackBeginCheckout(items: AnalyticsItem[], totalValue: number) {
  pushEvent("begin_checkout", {
    currency: "INR",
    value: totalValue,
    items,
  });
}

export function trackPurchase(
  transactionId: string,
  items: AnalyticsItem[],
  totalValue: number
) {
  pushEvent("purchase", {
    transaction_id: transactionId,
    currency: "INR",
    value: totalValue,
    items,
  });
}
