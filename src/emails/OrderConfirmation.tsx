import * as React from "react";

export interface OrderConfirmationLineItem {
  title: string;
  quantityLabel: string;
  amountFormatted: string;
}

export interface OrderConfirmationProps {
  customer_name: string;
  order_number: string;
  invoice_number?: string;
  swatch_voucher_code?: string | null;
  items?: OrderConfirmationLineItem[];
  total_formatted?: string;
}

export const OrderConfirmationEmail = ({
  customer_name,
  order_number,
  invoice_number,
  swatch_voucher_code,
  items = [],
  total_formatted,
}: OrderConfirmationProps) => {
  const ink = "#1F1D1A";
  const muted = "#524E47";
  const bg = "#F7F5F0";
  const container = "#FCFAF6";
  const border = "#DFDAD0";
  const accent = "#2D4239";

  return (
    <html lang="en">
      <head>
        <title>Order Confirmation #{order_number} — Fabriclicious</title>
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: bg,
          fontFamily: 'Georgia, "Times New Roman", serif',
          color: ink,
        }}
      >
        <table
          role="presentation"
          border={0}
          cellPadding="0"
          cellSpacing="0"
          width="100%"
          style={{ backgroundColor: bg }}
        >
          <tbody>
            <tr>
              <td align="center" style={{ padding: "36px 16px" }}>
                <table
                  role="presentation"
                  border={0}
                  cellPadding="0"
                  cellSpacing="0"
                  width="100%"
                  style={{
                    maxWidth: "600px",
                    backgroundColor: container,
                    border: `1px solid ${border}`,
                    borderRadius: "16px",
                  }}
                >
                  <tbody>
                    <tr>
                      <td style={{ padding: "36px 32px" }}>
                        <p
                          style={{
                            fontSize: "11px",
                            color: accent,
                            fontFamily: "monospace",
                            textTransform: "uppercase",
                            letterSpacing: "2px",
                            margin: "0 0 24px 0",
                          }}
                        >
                          FABRICLICIOUS • NEW DELHI CUTTING STUDIO
                        </p>
                        <p
                          style={{
                            fontSize: "22px",
                            color: ink,
                            margin: "0 0 16px 0",
                          }}
                        >
                          Thank you, {customer_name}. Order #{order_number} is
                          confirmed.
                        </p>
                        {invoice_number && (
                          <p
                            style={{
                              fontSize: "13px",
                              color: muted,
                              fontFamily: "monospace",
                              margin: "0 0 20px 0",
                            }}
                          >
                            CGST Rule 46 Tax Invoice: {invoice_number} (GSTIN:
                            07AGUPM2548P1ZH)
                          </p>
                        )}
                        <p
                          style={{
                            fontSize: "15px",
                            color: muted,
                            lineHeight: "1.6",
                            margin: "0 0 24px 0",
                            fontFamily: "system-ui, sans-serif",
                          }}
                        >
                          Your single-bolt reservation is queued on our Okhla
                          cutting tables. Cuts up to 3.0m ship in a
                          tissue-interleaved archival box; cuts above 3.0m are
                          double-fold book-rolled onto an 84–85 cm boxed kraft
                          core (or Couture Open-Width Tube if selected) to
                          prevent hard center creases during transit.
                        </p>

                        {items.length > 0 && (
                          <table
                            border={0}
                            cellPadding="10"
                            cellSpacing="0"
                            width="100%"
                            style={{
                              marginBottom: "24px",
                              borderCollapse: "collapse",
                              border: `1px solid ${border}`,
                            }}
                          >
                            <thead>
                              <tr>
                                <th
                                  align="left"
                                  style={{
                                    borderBottom: `1px solid ${border}`,
                                    fontSize: "11px",
                                    fontFamily: "monospace",
                                    textTransform: "uppercase",
                                    color: muted,
                                  }}
                                >
                                  Cloth / Specimen
                                </th>
                                <th
                                  align="right"
                                  style={{
                                    borderBottom: `1px solid ${border}`,
                                    fontSize: "11px",
                                    fontFamily: "monospace",
                                    textTransform: "uppercase",
                                    color: muted,
                                  }}
                                >
                                  Cut
                                </th>
                                <th
                                  align="right"
                                  style={{
                                    borderBottom: `1px solid ${border}`,
                                    fontSize: "11px",
                                    fontFamily: "monospace",
                                    textTransform: "uppercase",
                                    color: muted,
                                  }}
                                >
                                  Amount
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {items.map((line, i) => (
                                <tr key={i}>
                                  <td
                                    style={{
                                      borderBottom: `1px solid ${border}`,
                                      fontSize: "13px",
                                      fontFamily: "system-ui, sans-serif",
                                    }}
                                  >
                                    {line.title}
                                  </td>
                                  <td
                                    align="right"
                                    style={{
                                      borderBottom: `1px solid ${border}`,
                                      fontSize: "13px",
                                      fontFamily: "monospace",
                                    }}
                                  >
                                    {line.quantityLabel}
                                  </td>
                                  <td
                                    align="right"
                                    style={{
                                      borderBottom: `1px solid ${border}`,
                                      fontSize: "13px",
                                      fontFamily: "monospace",
                                    }}
                                  >
                                    {line.amountFormatted}
                                  </td>
                                </tr>
                              ))}
                              {total_formatted && (
                                <tr>
                                  <td
                                    colSpan={2}
                                    align="right"
                                    style={{
                                      paddingTop: "12px",
                                      fontSize: "12px",
                                      fontFamily: "monospace",
                                      textTransform: "uppercase",
                                      color: muted,
                                    }}
                                  >
                                    Total Paid
                                  </td>
                                  <td
                                    align="right"
                                    style={{
                                      paddingTop: "12px",
                                      fontSize: "14px",
                                      fontFamily: "monospace",
                                      fontWeight: "bold",
                                    }}
                                  >
                                    {total_formatted}
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        )}

                        {swatch_voucher_code && (
                          <div
                            style={{
                              padding: "14px 16px",
                              backgroundColor: "#E5ECE8",
                              borderRadius: "10px",
                              marginBottom: "24px",
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: ink,
                            }}
                          >
                            100% Swatch Credit Voucher:{" "}
                            <strong>{swatch_voucher_code}</strong> (redeemable
                            on any continuous fabric order of 2.0m or more).
                          </div>
                        )}

                        <p
                          style={{
                            fontSize: "12px",
                            color: muted,
                            fontFamily: "system-ui, sans-serif",
                            lineHeight: "1.5",
                            borderTop: `1px solid ${border}`,
                            paddingTop: "20px",
                            margin: 0,
                          }}
                        >
                          Fabriclicious (Retail Division of Mithila Enterprises,
                          Est. 1984) • TA-106, Okhla Estate Marg, New Delhi -
                          110019 • WhatsApp Cutting Desk: +91 98185 55220
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
};

export default OrderConfirmationEmail;
