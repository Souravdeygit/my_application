import { useMemo, useState } from "react";
import "./JewelleryCosting.css";

interface CostItem {
  id: number;
  category: string;
  customCategory: string;
  description: string;
  quantity: string;
  rate: string;
}

const initialCosts: CostItem[] = [
  { id: 1, category: "Metal", customCategory: "", description: "Gold / silver cost", quantity: "1", rate: "" },
  { id: 2, category: "Stone", customCategory: "", description: "Diamond / gemstone cost", quantity: "1", rate: "" },
  { id: 3, category: "Labour", customCategory: "", description: "Making charges", quantity: "1", rate: "" },
  { id: 4, category: "Rhodium", customCategory: "", description: "Rhodium plating", quantity: "1", rate: "" },
  { id: 5, category: "Polishing", customCategory: "", description: "Finishing and polishing", quantity: "1", rate: "" },
  { id: 6, category: "Others", customCategory: "", description: "Additional charges", quantity: "1", rate: "" },
];

const sanitizeNumberInput = (raw: string): string => {
  if (raw === "") return "";
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  const normalized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;

  return normalized.replace(/^0+(?=\d)/, "");
};

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(Number(value)) ? Number(value) : 0);

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const JewelleryCosting = () => {
  const [invoiceNumber, setInvoiceNumber] = useState("JC-0001");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [itemName, setItemName] = useState("Gold Ring");
  const [itemDescription, setItemDescription] = useState("");
  const [grossWeight, setGrossWeight] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [metalPurity, setMetalPurity] = useState("22K");
  const [costs, setCosts] = useState<CostItem[]>(initialCosts);
  const [discount, setDiscount] = useState("");
  const [taxPercent, setTaxPercent] = useState("");
  const [notes, setNotes] = useState("");

  const subtotal = useMemo(
    () =>
      costs.reduce(
        (sum, item) =>
          sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0),
        0
      ),
    [costs]
  );

  const discountAmount = Math.min(
    Math.max(parseFloat(discount) || 0, 0),
    subtotal
  );
  const taxableAmount = Math.max(subtotal - discountAmount, 0);
  const taxAmount =
    (taxableAmount * Math.max(parseFloat(taxPercent) || 0, 0)) / 100;
  const grandTotal = taxableAmount + taxAmount;

  const updateCost = (
    id: number,
    field: keyof Omit<CostItem, "id">,
    value: string
  ) => {
    setCosts((currentCosts) =>
      currentCosts.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addCost = () => {
    setCosts((currentCosts) => {
      const nextId = currentCosts.length
        ? Math.max(...currentCosts.map((item) => item.id)) + 1
        : 1;

      return [
        ...currentCosts,
        {
          id: nextId,
          category: "Others",
          customCategory: "",
          description: "",
          quantity: "1",
          rate: "",
        },
      ];
    });
  };

  const deleteCost = (id: number) => {
    setCosts((currentCosts) =>
      currentCosts.filter((item) => item.id !== id)
    );
  };

  const printInvoice = () => {
    const printWindow = window.open("", "_blank", "width=1000,height=850");

    if (!printWindow) {
      window.alert("Please allow pop-ups in your browser to print the invoice.");
      return;
    }

    const rows = costs
      .map((item, index) => {
        const displayCategory =
          item.category === "Others" && item.customCategory.trim()
            ? item.customCategory.trim()
            : item.category;

        const qty = parseFloat(item.quantity) || 0;
        const rate = parseFloat(item.rate) || 0;

        return `
          <tr>
            <td>${String(index + 1).padStart(2, "0")}</td>
            <td>${escapeHtml(displayCategory)}</td>
            <td>${escapeHtml(item.description || "—")}</td>
            <td class="number">${qty}</td>
            <td class="money">${formatCurrency(rate)}</td>
            <td class="money">${formatCurrency(qty * rate)}</td>
          </tr>`;
      })
      .join("");

    const formattedDate = invoiceDate
      ? new Date(`${invoiceDate}T00:00:00`).toLocaleDateString("en-IN")
      : "—";

    printWindow.document.open();
    printWindow.document.write(`<!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Jewellery Costing Invoice</title>
        <style>
          * { box-sizing: border-box; }
          @page { size: A4; margin: 13mm; }
          body { margin: 0; color: #172538; font: 10px Arial, sans-serif; }
          .invoice { width: 100%; }
          .brand { text-align: center; border-bottom: 2px solid #c49a4a; padding-bottom: 12px; }
          .brand h1 { margin: 0; color: #10253b; font: bold 25px Georgia, serif; }
          .brand p { margin: 5px 0 0; color: #8b6a31; font-size: 8px; letter-spacing: 2px; font-weight: bold; }
          .heading { display: flex; justify-content: space-between; margin: 18px 0 14px; }
          .heading h2 { margin: 0 0 5px; font: bold 19px Georgia, serif; }
          .muted { color: #707782; line-height: 1.6; }
          .meta { text-align: right; line-height: 1.8; }
          .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
          .panel { border: 1px solid #ded8cc; padding: 10px; min-height: 75px; }
          .panel h3, .item h3 { margin: 0 0 7px; color: #98702e; font-size: 8px; letter-spacing: 1px; text-transform: uppercase; }
          .panel p { margin: 2px 0; line-height: 1.45; }
          .item { margin-bottom: 14px; }
          table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          th { background: #f8f5ee; color: #746b5c; font-size: 8px; text-transform: uppercase; }
          th, td { border: 1px solid #ded8cc; padding: 8px 6px; text-align: left; }
          td { font-size: 9px; }
          .number { text-align: center; }
          .money { text-align: right; white-space: nowrap; }
          .totals { width: 290px; margin: 14px 0 0 auto; }
          .totals td { padding: 7px 8px; }
          .totals td:last-child { text-align: right; white-space: nowrap; }
          .grand td { background: #f8f5ee; color: #8d6727; font-weight: bold; font-size: 12px; }
          .notes { margin-top: 18px; border-top: 1px solid #ded8cc; padding-top: 10px; }
          .sign { display: flex; justify-content: space-between; margin-top: 45px; }
          .sign span { width: 180px; border-top: 1px solid #777; padding-top: 6px; text-align: center; color: #707782; }
          .footer { margin-top: 20px; text-align: center; color: #777; font-size: 8px; }
        </style>
      </head>
      <body>
        <main class="invoice">
          <header class="brand">
            <h1>YOUR JEWELLERY COMPANY</h1>
            <p>JEWELLERY MANUFACTURING &amp; COSTING</p>
          </header>
          <section class="heading">
            <div><h2>Costing Invoice</h2><div class="muted">Jewellery manufacturing cost statement</div></div>
            <div class="meta"><div><strong>Invoice:</strong> ${escapeHtml(invoiceNumber)}</div><div><strong>Date:</strong> ${formattedDate}</div></div>
          </section>
          <section class="two-col">
            <div class="panel"><h3>Customer details</h3>
              <p><strong>${escapeHtml(customerName || "—")}</strong></p>
              <p>${escapeHtml(customerPhone || "—")}</p>
              <p>${escapeHtml(customerAddress || "—")}</p>
            </div>
            <div class="panel"><h3>Jewellery details</h3>
              <p><strong>${escapeHtml(itemName || "—")}</strong> · ${escapeHtml(metalPurity)}</p>
              <p>Gross weight: ${parseFloat(grossWeight) || 0} g | Net weight: ${parseFloat(netWeight) || 0} g</p>
              <p>${escapeHtml(itemDescription || "No additional description")}</p>
            </div>
          </section>
          <section class="item"><h3>Cost breakdown</h3>
            <table>
              <thead><tr><th style="width:7%">#</th><th style="width:16%">Category</th><th>Description</th><th style="width:11%">Qty</th><th style="width:17%">Rate</th><th style="width:19%">Amount</th></tr></thead>
              <tbody>${rows || '<tr><td colspan="6">No cost items added</td></tr>'}</tbody>
            </table>
          </section>
          <table class="totals">
            <tr><td>Subtotal</td><td>${formatCurrency(subtotal)}</td></tr>
            <tr><td>Discount</td><td>− ${formatCurrency(discountAmount)}</td></tr>
            <tr><td>Tax (${Math.max(parseFloat(taxPercent) || 0, 0)}%)</td><td>${formatCurrency(taxAmount)}</td></tr>
            <tr class="grand"><td>Grand total</td><td>${formatCurrency(grandTotal)}</td></tr>
          </table>
          ${
            notes
              ? `<section class="notes"><strong>Notes:</strong><p>${escapeHtml(notes).replace(/\n/g, "<br />")}</p></section>`
              : ""
          }
          <div class="sign"><span>Customer signature</span><span>Authorized signature</span></div>
          <div class="footer">Thank you for your business.</div>
        </main>
        <script>
          window.onload = function () {
            setTimeout(function () { window.print(); }, 300);
          };
        </script>
      </body>
      </html>`);
    printWindow.document.close();
  };

  return (
    <div className="costing-page">
      <div className="costing-header">
        <div>
          <div className="costing-eyebrow">JEWELLERY MANUFACTURING</div>
          <h1>Jewellery Costing</h1>
          <p>
            Prepare a detailed cost breakdown and generate a professional invoice.
          </p>
        </div>

        <div className="costing-actions">
          <button
            type="button"
            className="costing-print-btn"
            onClick={printInvoice}
          >
            ▤ &nbsp; Print Invoice
          </button>
          <button type="button" className="costing-add-btn" onClick={addCost}>
            ＋ Add Cost
          </button>
        </div>
      </div>

      <div className="costing-summary">
        <div className="costing-summary-card">
          <div className="costing-summary-icon">◇</div>
          <div>
            <span>Cost Categories</span>
            <strong>{costs.length}</strong>
          </div>
        </div>
        <div className="costing-summary-card">
          <div className="costing-summary-icon">₹</div>
          <div>
            <span>Cost Subtotal</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
        </div>
        <div className="costing-summary-card costing-summary-highlight">
          <div className="costing-summary-icon">✦</div>
          <div>
            <span>Grand Total</span>
            <strong>{formatCurrency(grandTotal)}</strong>
          </div>
        </div>
      </div>

      <section className="costing-card">
        <div className="costing-card-heading">
          <div>
            <div className="costing-section-eyebrow">INVOICE INFORMATION</div>
            <h2>Invoice &amp; Customer Details</h2>
          </div>
          <span className="costing-record-pill">Invoice details</span>
        </div>

        <div className="costing-form-grid">
          <label>
            Invoice Number
            <input
              value={invoiceNumber}
              onChange={(event) => setInvoiceNumber(event.target.value)}
              placeholder="JC-0001"
            />
          </label>
          <label>
            Invoice Date
            <input
              type="date"
              value={invoiceDate}
              onChange={(event) => setInvoiceDate(event.target.value)}
            />
          </label>
          <label>
            Customer Name
            <input
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Enter customer name"
            />
          </label>
          <label>
            Phone Number
            <input
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              placeholder="Enter phone number"
            />
          </label>
          <label className="costing-full-field">
            Customer Address
            <textarea
              rows={2}
              value={customerAddress}
              onChange={(event) => setCustomerAddress(event.target.value)}
              placeholder="Enter customer address"
            />
          </label>
        </div>
      </section>

      <section className="costing-card">
        <div className="costing-card-heading">
          <div>
            <div className="costing-section-eyebrow">PRODUCT INFORMATION</div>
            <h2>Jewellery Details</h2>
          </div>
        </div>

        <div className="costing-form-grid">
          <label>
            Jewellery Name / Type
            <input
              value={itemName}
              onChange={(event) => setItemName(event.target.value)}
              placeholder="e.g. Gold Ring"
            />
          </label>
          <label>
            Metal Purity
            <select
              value={metalPurity}
              onChange={(event) => setMetalPurity(event.target.value)}
            >
              <option>24K</option>
              <option>22K</option>
              <option>20K</option>
              <option>18K</option>
              <option>14K</option>
              <option>925 Silver</option>
              <option>Platinum</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            Gross Weight (g)
            <input
              type="text"
              inputMode="decimal"
              value={grossWeight}
              placeholder="0.000"
              onChange={(event) =>
                setGrossWeight(sanitizeNumberInput(event.target.value))
              }
            />
          </label>
          <label>
            Net Weight (g)
            <input
              type="text"
              inputMode="decimal"
              value={netWeight}
              placeholder="0.000"
              onChange={(event) =>
                setNetWeight(sanitizeNumberInput(event.target.value))
              }
            />
          </label>
          <label className="costing-full-field">
            Description
            <textarea
              rows={2}
              value={itemDescription}
              onChange={(event) => setItemDescription(event.target.value)}
              placeholder="Design, size, colour or other product details"
            />
          </label>
        </div>
      </section>

      <section className="costing-card costing-breakdown-card">
        <div className="costing-card-heading">
          <div>
            <div className="costing-section-eyebrow">MANUFACTURING EXPENSES</div>
            <h2>Cost Breakdown</h2>
            <p>Add or update each component of the jewellery cost.</p>
          </div>
          <button
            type="button"
            className="costing-inline-add"
            onClick={addCost}
          >
            ＋ Add row
          </button>
        </div>

        <div className="costing-table-scroll">
          <table className="costing-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Cost Category</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Rate (₹)</th>
                <th>Amount (₹)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {costs.map((item, index) => {
                const rowAmount =
                  (parseFloat(item.quantity) || 0) *
                  (parseFloat(item.rate) || 0);

                return (
                  <tr key={item.id}>
                    <td className="costing-serial">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td>
                      <div className="costing-category-cell">
                        <select
                          value={item.category}
                          onChange={(event) =>
                            updateCost(item.id, "category", event.target.value)
                          }
                        >
                          <option value="Metal">Metal</option>
                          <option value="Stone">Stone</option>
                          <option value="Labour">Labour</option>
                          <option value="Rhodium">Rhodium</option>
                          <option value="Polishing">Polishing</option>
                          <option value="Others">Others</option>
                        </select>
                        {item.category === "Others" && (
                          <input
                            type="text"
                            className="costing-custom-category-input"
                            value={item.customCategory}
                            onChange={(event) =>
                              updateCost(
                                item.id,
                                "customCategory",
                                event.target.value
                              )
                            }
                            placeholder="Enter category name"
                          />
                        )}
                      </div>
                    </td>
                    <td>
                      <input
                        className="costing-description-input"
                        value={item.description}
                        onChange={(event) =>
                          updateCost(item.id, "description", event.target.value)
                        }
                        placeholder="Enter description"
                      />
                    </td>
                    <td>
                      <input
                        className="costing-qty-input"
                        type="text"
                        inputMode="decimal"
                        value={item.quantity}
                        placeholder="1"
                        onChange={(event) =>
                          updateCost(
                            item.id,
                            "quantity",
                            sanitizeNumberInput(event.target.value)
                          )
                        }
                      />
                    </td>
                    <td>
                      <div className="costing-money-input">
                        <span>₹</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={item.rate}
                          placeholder="0.00"
                          onChange={(event) =>
                            updateCost(
                              item.id,
                              "rate",
                              sanitizeNumberInput(event.target.value)
                            )
                          }
                        />
                      </div>
                    </td>
                    <td className="costing-amount">
                      {formatCurrency(rowAmount)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="costing-delete-btn"
                        onClick={() => deleteCost(item.id)}
                        aria-label={`Remove ${item.category} cost`}
                        title="Remove row"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                );
              })}

              {costs.length === 0 && (
                <tr>
                  <td colSpan={7} className="costing-empty">
                    No cost rows. Select “Add Cost” to begin.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} className="costing-total-label">
                  COST SUBTOTAL
                </td>
                <td className="costing-total-value">
                  {formatCurrency(subtotal)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="costing-table-footer">
          <span>Amount = Quantity × Rate for each cost item.</span>
          <strong>Subtotal: {formatCurrency(subtotal)}</strong>
        </div>
      </section>

      <section className="costing-card costing-final-card">
        <div className="costing-card-heading">
          <div>
            <div className="costing-section-eyebrow">FINAL CALCULATION</div>
            <h2>Invoice Summary</h2>
          </div>
        </div>

        <div className="costing-final-layout">
          <label className="costing-notes-field">
            Additional Notes
            <textarea
              rows={4}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add payment terms, delivery details or other notes..."
            />
          </label>

          <div className="costing-totals-panel">
            <div className="costing-total-line">
              <span>Cost Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <div className="costing-adjustment-line">
              <label htmlFor="costing-discount">Discount (₹)</label>
              <div className="costing-money-input">
                <span>₹</span>
                <input
                  id="costing-discount"
                  type="text"
                  inputMode="decimal"
                  value={discount}
                  placeholder="0.00"
                  onChange={(event) =>
                    setDiscount(sanitizeNumberInput(event.target.value))
                  }
                />
              </div>
            </div>
            <div className="costing-adjustment-line">
              <label htmlFor="costing-tax">Tax (%)</label>
              <div className="costing-money-input">
                <input
                  id="costing-tax"
                  type="text"
                  inputMode="decimal"
                  value={taxPercent}
                  placeholder="0"
                  onChange={(event) =>
                    setTaxPercent(sanitizeNumberInput(event.target.value))
                  }
                />
                <span>%</span>
              </div>
            </div>
            <div className="costing-total-line">
              <span>Discount amount</span>
              <strong>− {formatCurrency(discountAmount)}</strong>
            </div>
            <div className="costing-total-line">
              <span>Tax amount</span>
              <strong>{formatCurrency(taxAmount)}</strong>
            </div>
            <div className="costing-grand-total">
              <span>Grand Total</span>
              <strong>{formatCurrency(grandTotal)}</strong>
            </div>
            <button
              type="button"
              className="costing-print-wide"
              onClick={printInvoice}
            >
              ▤ &nbsp; Print Costing Invoice
            </button>
          </div>
        </div>
      </section>

      <p className="costing-page-note">
        All calculations update automatically. Your invoice is generated from
        the values currently entered on this page.
      </p>
    </div>
  );
};

export default JewelleryCosting;
