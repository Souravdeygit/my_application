import { useCallback, useEffect, useMemo, useState } from "react";
import "./JewelleryCosting.css";

interface CostItem {
  id: number;
  category: string;
  customCategory: string;
  description: string;
  quantity: string;
  rate: string;
}

interface CostItemPayload {
  category: string;
  customCategory: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface JewelleryCostingPayload {
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  itemName: string;
  metalPurity: string;
  grossWeight: number;
  netWeight: number;
  itemDescription: string;
  subtotal: number;
  discount: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  grandTotal: number;
  notes: string;
  items: CostItemPayload[];
}

interface SavedJewelleryCosting extends JewelleryCostingPayload {
  id: number;
  createdAt?: string;
}

interface ApiListResponse {
  success: boolean;
  count: number;
  data: SavedJewelleryCosting[];
  message?: string;
}

interface ApiSingleResponse {
  success: boolean;
  message?: string;
  data?: SavedJewelleryCosting;
}

// Matches LoginPage.tsx and Employees.tsx
const BASE_URL = (
  import.meta.env.VITE_API_URL || "https://jwlapi.doasp.net"//"http://localhost/JwlApi"
).replace(/\/+$/, "");

const API_PATH = "/api/jewellerycostings";

const getAuthToken = (): string | null => {
  return localStorage.getItem("token") ?? sessionStorage.getItem("token");
};

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("You are not logged in. Please sign in first.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${BASE_URL}${normalizedPath}`;

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (networkError: unknown) {
    if (networkError instanceof DOMException && networkError.name === "AbortError") {
      throw networkError;
    }
    throw new Error(
      `Network/CORS error calling ${url}. Make sure the API is running and CORS allows your React origin.`
    );
  }

  const text = await response.text();
  let parsed: unknown = null;

  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new Error(text);
      }
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Session expired or unauthorized (401). Please sign in again.");
    }

    let serverMessage = `Request failed with status ${response.status}`;

    if (typeof parsed === "object" && parsed !== null) {
      const obj = parsed as {
        message?: unknown;
        title?: unknown;
        errors?: Record<string, string[]>;
      };

      if (typeof obj.message === "string" && obj.message.trim()) {
        serverMessage = obj.message;
      } else if (obj.errors && typeof obj.errors === "object") {
        const validationMessages = Object.values(obj.errors).flat().join(" ");
        serverMessage = validationMessages || serverMessage;
      } else if (typeof obj.title === "string" && obj.title.trim()) {
        serverMessage = obj.title;
      }
    }

    throw new Error(serverMessage);
  }

  return (parsed ?? {}) as T;
}

const createInitialCosts = (): CostItem[] => [
  { id: 1, category: "Metal", customCategory: "", description: "Gold / silver cost", quantity: "1", rate: "" },
  { id: 2, category: "Stone", customCategory: "", description: "Diamond / gemstone cost", quantity: "1", rate: "" },
  { id: 3, category: "Labour", customCategory: "", description: "Making charges", quantity: "1", rate: "" },
  { id: 4, category: "Rhodium", customCategory: "", description: "Rhodium plating", quantity: "1", rate: "" },
  { id: 5, category: "Polishing", customCategory: "", description: "Finishing and polishing", quantity: "1", rate: "" },
  { id: 6, category: "Others", customCategory: "", description: "Additional charges", quantity: "1", rate: "" },
];

const today = () => new Date().toISOString().slice(0, 10);

const toDateInputValue = (value?: string | null): string => {
  if (!value) return "";
  return value.split("T")[0];
};

const toNumberString = (value?: number | null): string => {
  if (value === null || value === undefined || Number(value) === 0) return "";
  return String(value);
};

const getNextInvoiceNumber = (records: SavedJewelleryCosting[]): string => {
  let maxNumber = 0;
  records.forEach((record) => {
    const match = record.invoiceNumber?.match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) maxNumber = num;
    }
  });
  return `JC-${String(maxNumber + 1).padStart(4, "0")}`;
};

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

const formatDisplayDate = (date: string) => {
  if (!date) return "—";
  const normalized = toDateInputValue(date);
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return normalized;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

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

const printInvoiceData = (data: JewelleryCostingPayload) => {
  const printWindow = window.open("", "_blank", "width=1000,height=850");

  if (!printWindow) {
    window.alert("Please allow pop-ups in your browser to print the invoice.");
    return;
  }

  const rows = data.items
    .map((item, index) => {
      const displayCategory =
        item.category === "Others" && item.customCategory?.trim()
          ? item.customCategory.trim()
          : item.category;

      return `
        <tr>
          <td>${String(index + 1).padStart(2, "0")}</td>
          <td>${escapeHtml(displayCategory)}</td>
          <td>${escapeHtml(item.description || "—")}</td>
          <td class="number">${item.quantity}</td>
          <td class="money">${formatCurrency(item.rate)}</td>
          <td class="money">${formatCurrency(item.amount)}</td>
        </tr>`;
    })
    .join("");

  const formattedDate = data.invoiceDate
    ? new Date(`${toDateInputValue(data.invoiceDate)}T00:00:00`).toLocaleDateString("en-IN")
    : "—";

  printWindow.document.open();
  printWindow.document.write(`<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Jewellery Costing Invoice - ${escapeHtml(data.invoiceNumber)}</title>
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
          <div class="meta"><div><strong>Invoice:</strong> ${escapeHtml(data.invoiceNumber)}</div><div><strong>Date:</strong> ${formattedDate}</div></div>
        </section>
        <section class="two-col">
          <div class="panel"><h3>Customer details</h3>
            <p><strong>${escapeHtml(data.customerName || "—")}</strong></p>
            <p>${escapeHtml(data.customerPhone || "—")}</p>
            <p>${escapeHtml(data.customerAddress || "—")}</p>
          </div>
          <div class="panel"><h3>Jewellery details</h3>
            <p><strong>${escapeHtml(data.itemName || "—")}</strong> · ${escapeHtml(data.metalPurity)}</p>
            <p>Gross weight: ${data.grossWeight || 0} g | Net weight: ${data.netWeight || 0} g</p>
            <p>${escapeHtml(data.itemDescription || "No additional description")}</p>
          </div>
        </section>
        <section class="item"><h3>Cost breakdown</h3>
          <table>
            <thead><tr><th style="width:7%">#</th><th style="width:16%">Category</th><th>Description</th><th style="width:11%">Qty</th><th style="width:17%">Rate</th><th style="width:19%">Amount</th></tr></thead>
            <tbody>${rows || '<tr><td colspan="6">No cost items added</td></tr>'}</tbody>
          </table>
        </section>
        <table class="totals">
          <tr><td>Subtotal</td><td>${formatCurrency(data.subtotal)}</td></tr>
          <tr><td>Discount</td><td>− ${formatCurrency(data.discountAmount)}</td></tr>
          <tr><td>Tax (${Math.max(data.taxPercent || 0, 0)}%)</td><td>${formatCurrency(data.taxAmount)}</td></tr>
          <tr class="grand"><td>Grand total</td><td>${formatCurrency(data.grandTotal)}</td></tr>
        </table>
        ${
          data.notes
            ? `<section class="notes"><strong>Notes:</strong><p>${escapeHtml(data.notes).replace(/\n/g, "<br />")}</p></section>`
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

const JewelleryCosting = () => {
  // Active form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("JC-0001");
  const [invoiceDate, setInvoiceDate] = useState(today());
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [itemName, setItemName] = useState("Gold Ring");
  const [itemDescription, setItemDescription] = useState("");
  const [grossWeight, setGrossWeight] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [metalPurity, setMetalPurity] = useState("22K");
  const [costs, setCosts] = useState<CostItem[]>(createInitialCosts);
  const [discount, setDiscount] = useState("");
  const [taxPercent, setTaxPercent] = useState("");
  const [notes, setNotes] = useState("");

  // API & feedback state
  const [savedCostings, setSavedCostings] = useState<SavedJewelleryCosting[]>([]);
  const [savedSearch, setSavedSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [listError, setListError] = useState("");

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

  const buildPayload = (): JewelleryCostingPayload => ({
    invoiceNumber: invoiceNumber.trim(),
    invoiceDate: invoiceDate || today(),
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    customerAddress: customerAddress.trim(),
    itemName: itemName.trim(),
    metalPurity,
    grossWeight: parseFloat(grossWeight) || 0,
    netWeight: parseFloat(netWeight) || 0,
    itemDescription: itemDescription.trim(),
    subtotal: Number(subtotal.toFixed(2)),
    discount: Math.max(parseFloat(discount) || 0, 0),
    discountAmount: Number(discountAmount.toFixed(2)),
    taxPercent: Math.max(parseFloat(taxPercent) || 0, 0),
    taxAmount: Number(taxAmount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
    notes: notes.trim(),
    items: costs.map((item) => {
      const qty = parseFloat(item.quantity) || 0;
      const rate = parseFloat(item.rate) || 0;
      return {
        category: item.category,
        customCategory: item.category === "Others" ? item.customCategory.trim() : "",
        description: item.description.trim(),
        quantity: qty,
        rate,
        amount: Number((qty * rate).toFixed(2)),
      };
    }),
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(savedSearch.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [savedSearch]);

  const fetchSavedCostings = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoadingList(true);
        setListError("");

        const query = debouncedSearch
          ? `?search=${encodeURIComponent(debouncedSearch)}`
          : "";

        const result = await apiRequest<ApiListResponse>(`${API_PATH}${query}`, {
          method: "GET",
          signal,
        });

        setSavedCostings(Array.isArray(result.data) ? result.data : []);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setListError(
          err instanceof Error
            ? err.message
            : "Could not load saved costings."
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoadingList(false);
        }
      }
    },
    [debouncedSearch]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchSavedCostings(controller.signal);
    return () => controller.abort();
  }, [fetchSavedCostings]);

  const resetForm = () => {
    setEditingId(null);
    setInvoiceNumber(getNextInvoiceNumber(savedCostings));
    setInvoiceDate(today());
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setItemName("Gold Ring");
    setItemDescription("");
    setGrossWeight("");
    setNetWeight("");
    setMetalPurity("22K");
    setCosts(createInitialCosts());
    setDiscount("");
    setTaxPercent("");
    setNotes("");
    setStatusMessage(null);
  };

  const loadCostingIntoForm = (record: SavedJewelleryCosting) => {
    setEditingId(record.id);
    setInvoiceNumber(record.invoiceNumber || "");
    setInvoiceDate(toDateInputValue(record.invoiceDate) || today());
    setCustomerName(record.customerName || "");
    setCustomerPhone(record.customerPhone || "");
    setCustomerAddress(record.customerAddress || "");
    setItemName(record.itemName || "");
    setMetalPurity(record.metalPurity || "22K");
    setGrossWeight(toNumberString(record.grossWeight));
    setNetWeight(toNumberString(record.netWeight));
    setItemDescription(record.itemDescription || "");
    setDiscount(toNumberString(record.discount));
    setTaxPercent(toNumberString(record.taxPercent));
    setNotes(record.notes || "");

    const mappedItems: CostItem[] = (record.items || []).map((item, idx) => ({
      id: idx + 1,
      category: item.category || "Others",
      customCategory: item.customCategory || "",
      description: item.description || "",
      quantity: item.quantity !== undefined && item.quantity !== null ? String(item.quantity) : "1",
      rate: toNumberString(item.rate),
    }));

    setCosts(mappedItems.length > 0 ? mappedItems : createInitialCosts());
    setStatusMessage({
      type: "success",
      text: `Loaded invoice ${record.invoiceNumber} for editing.`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveCosting = async () => {
    setStatusMessage(null);

    if (!invoiceNumber.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please enter an Invoice Number before saving.",
      });
      return;
    }

    if (!customerName.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please enter Customer Name before saving.",
      });
      return;
    }

    if (costs.length === 0) {
      setStatusMessage({
        type: "error",
        text: "Please add at least one cost row before saving.",
      });
      return;
    }

    try {
      setIsSaving(true);
      const payload = buildPayload();

      if (editingId !== null) {
        const result = await apiRequest<ApiSingleResponse>(
          `${API_PATH}/${editingId}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        setStatusMessage({
          type: "success",
          text: result.message || `Invoice ${payload.invoiceNumber} updated in database.`,
        });
      } else {
        const result = await apiRequest<ApiSingleResponse>(API_PATH, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (result.data?.id) {
          setEditingId(result.data.id);
        }

        setStatusMessage({
          type: "success",
          text: result.message || `Invoice ${payload.invoiceNumber} saved to database.`,
        });
      }

      await fetchSavedCostings();
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to save costing invoice.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const deleteSavedCosting = async (record: SavedJewelleryCosting) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete invoice ${record.invoiceNumber}?`
    );
    if (!confirmed) return;

    try {
      setDeletingId(record.id);
      setStatusMessage(null);

      await apiRequest<ApiSingleResponse>(`${API_PATH}/${record.id}`, {
        method: "DELETE",
      });

      if (editingId === record.id) {
        setEditingId(null);
      }

      setStatusMessage({
        type: "success",
        text: `Invoice ${record.invoiceNumber} deleted.`,
      });

      await fetchSavedCostings();
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to delete costing invoice.",
      });
    } finally {
      setDeletingId(null);
    }
  };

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
    printInvoiceData(buildPayload());
  };

  return (
    <div className="costing-page">
      <div className="costing-header">
        <div>
          <div className="costing-eyebrow">JEWELLERY MANUFACTURING</div>
          <h1>Jewellery Costing</h1>
          <p>
            Prepare a detailed cost breakdown, save to database, and generate a
            professional invoice.
          </p>
        </div>

        <div className="costing-actions">
          <button
            type="button"
            className="costing-print-btn"
            onClick={resetForm}
            disabled={isSaving}
          >
            ＋ New
          </button>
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
          <button
            type="button"
            className="costing-save-btn"
            onClick={saveCosting}
            disabled={isSaving}
          >
            {isSaving
              ? "Saving..."
              : editingId !== null
              ? "✓ Update Costing"
              : "✓ Save Costing"}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`costing-alert ${
            statusMessage.type === "success"
              ? "costing-alert-success"
              : "costing-alert-error"
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            className="costing-alert-close"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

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
          <span className="costing-record-pill">
            {editingId !== null ? `Editing #${editingId}` : "New invoice"}
          </span>
        </div>

        <div className="costing-form-grid">
          <label>
            Invoice Number *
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
            Customer Name *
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

            <div className="costing-summary-actions">
              <button
                type="button"
                className="costing-save-wide"
                onClick={saveCosting}
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving..."
                  : editingId !== null
                  ? "✓ Update Costing"
                  : "✓ Save Costing"}
              </button>
              <button
                type="button"
                className="costing-print-wide"
                onClick={printInvoice}
              >
                ▤ &nbsp; Print Costing Invoice
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SAVED COSTINGS LIST */}
      <section className="costing-card">
        <div className="costing-card-heading">
          <div>
            <div className="costing-section-eyebrow">SAVED RECORDS</div>
            <h2>Saved Costing Invoices</h2>
            <p>Load an existing invoice to edit, print, or delete.</p>
          </div>

          <input
            type="text"
            className="costing-saved-search"
            value={savedSearch}
            onChange={(event) => setSavedSearch(event.target.value)}
            placeholder="Search invoice, customer, item..."
          />
        </div>

        {listError && (
          <div className="costing-alert costing-alert-error costing-alert-inline">
            <span>{listError}</span>
          </div>
        )}

        <div className="costing-table-scroll">
          <table className="costing-table costing-saved-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Jewellery</th>
                <th>Grand Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingList ? (
                <tr>
                  <td colSpan={7} className="costing-empty">
                    Loading saved invoices...
                  </td>
                </tr>
              ) : savedCostings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="costing-empty">
                    No saved costing invoices found.
                  </td>
                </tr>
              ) : (
                savedCostings.map((record, index) => (
                  <tr key={record.id}>
                    <td className="costing-serial">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td>
                      <strong>{record.invoiceNumber}</strong>
                    </td>
                    <td>{formatDisplayDate(record.invoiceDate)}</td>
                    <td>
                      <div>{record.customerName || "—"}</div>
                      <small className="costing-subtext">
                        {record.customerPhone || ""}
                      </small>
                    </td>
                    <td>
                      <div>{record.itemName || "—"}</div>
                      <small className="costing-subtext">
                        {record.metalPurity} · {record.netWeight || 0} g
                      </small>
                    </td>
                    <td className="costing-amount">
                      {formatCurrency(record.grandTotal)}
                    </td>
                    <td>
                      <div className="costing-row-actions">
                        <button
                          type="button"
                          className="costing-row-btn"
                          onClick={() => loadCostingIntoForm(record)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="costing-row-btn"
                          onClick={() => printInvoiceData(record)}
                        >
                          Print
                        </button>
                        <button
                          type="button"
                          className="costing-delete-btn"
                          disabled={deletingId === record.id}
                          onClick={() => deleteSavedCosting(record)}
                          title="Delete invoice"
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="costing-page-note">
        All calculations update automatically. Click “Save Costing” to store the
        invoice in SQL Server.
      </p>
    </div>
  );
};

export default JewelleryCosting;