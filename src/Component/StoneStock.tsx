import React, { useEffect, useMemo, useState } from "react";
import "./StoneStock.css";
import { apiRequest } from "./apiClient";

interface ApiStone {
  id: number;
  stoneType: string;
  stoneName: string;
  stoneSize: string;
  stoneCategory: string;
  count: number;
  price: number;
}

interface ApiListResponse {
  success: boolean;
  count: number;
  data: ApiStone[];
  message?: string;
}

interface ApiSingleResponse {
  success: boolean;
  message?: string;
  data?: ApiStone;
}

interface ApiBulkResponse {
  success: boolean;
  message?: string;
  count?: number;
}

type Stone = ApiStone;

const STORAGE_KEY = "jewelleryStoneStock";

const defaultStones: Stone[] = [
  {
    id: 1,
    stoneType: "Diamond",
    stoneName: "Round Brilliant",
    stoneSize: "2 mm",
    stoneCategory: "Premium",
    count: 120,
    price: 500,
  },
  {
    id: 2,
    stoneType: "Ruby",
    stoneName: "Natural Ruby",
    stoneSize: "3 mm",
    stoneCategory: "Precious",
    count: 80,
    price: 350,
  },
  {
    id: 3,
    stoneType: "Emerald",
    stoneName: "Oval Emerald",
    stoneSize: "4 mm",
    stoneCategory: "Premium",
    count: 65,
    price: 420,
  },
  {
    id: 4,
    stoneType: "Sapphire",
    stoneName: "Blue Sapphire",
    stoneSize: "3.5 mm",
    stoneCategory: "Precious",
    count: 45,
    price: 600,
  },
];

const emptyForm = {
  stoneType: "",
  stoneName: "",
  stoneSize: "",
  stoneCategory: "",
  count: "",
  price: "",
};

const StoneStock: React.FC = () => {
  const [stones, setStones] = useState<Stone[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState(emptyForm);

  const [savedMessage, setSavedMessage] = useState("");

  // Load saved data from API
  useEffect(() => {
    let cancelled = false;
    apiRequest<ApiListResponse>("/api/stones")
      .then((result) => {
        if (cancelled) return;
        if (Array.isArray(result.data)) setStones(result.data);
      })
      .catch(() => {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
          try { setStones(JSON.parse(savedData)); } catch { setStones(defaultStones); }
        } else {
          setStones(defaultStones);
        }
      });
    return () => { cancelled = true; };
  }, []);

  // Save data automatically whenever stock changes
  useEffect(() => {
    if (stones.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stones));
    }
  }, [stones]);

  // Unique stone types
  const stoneTypes = useMemo(() => {
    return Array.from(new Set(stones.map((stone) => stone.stoneType)));
  }, [stones]);

  // Unique categories
  const categories = useMemo(() => {
    return Array.from(new Set(stones.map((stone) => stone.stoneCategory)));
  }, [stones]);

  // Filter
  const filteredStones = useMemo(() => {
    return stones.filter((stone) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        stone.stoneType.toLowerCase().includes(searchText) ||
        stone.stoneName.toLowerCase().includes(searchText) ||
        stone.stoneSize.toLowerCase().includes(searchText) ||
        stone.stoneCategory.toLowerCase().includes(searchText);

      const matchesType =
        typeFilter === "All" || stone.stoneType === typeFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        stone.stoneCategory === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [stones, search, typeFilter, categoryFilter]);

  // Summary
  const totalTypes = stones.length;

  const totalCount = stones.reduce(
    (sum, stone) => sum + Number(stone.count),
    0
  );

  const totalValue = stones.reduce(
    (sum, stone) => sum + Number(stone.count) * Number(stone.price),
    0
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Open Add Modal
  const handleAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  // Open Edit Modal
  const handleEdit = (stone: Stone) => {
    setEditingId(stone.id);

    setForm({
      stoneType: stone.stoneType,
      stoneName: stone.stoneName,
      stoneSize: stone.stoneSize,
      stoneCategory: stone.stoneCategory,
      count: String(stone.count),
      price: String(stone.price),
    });

    setShowModal(true);
  };

  // Input change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save Stone
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !form.stoneType ||
      !form.stoneName ||
      !form.stoneSize ||
      !form.stoneCategory ||
      !form.count ||
      !form.price
    ) {
      alert("Please fill all fields.");
      return;
    }

    const count = Number(form.count);
    const price = Number(form.price);

    if (count < 0 || price < 0) {
      alert("Count and price cannot be negative.");
      return;
    }

    const payload = {
      stoneType: form.stoneType,
      stoneName: form.stoneName,
      stoneSize: form.stoneSize,
      stoneCategory: form.stoneCategory,
      count,
      price,
    };

    try {
      if (editingId !== null) {
        await apiRequest<ApiSingleResponse>(`/api/stones/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setStones((previous) =>
          previous.map((stone) =>
            stone.id === editingId ? { ...stone, ...payload } : stone
          )
        );
        showSavedMessage("Stone stock updated successfully.");
      } else {
        const result = await apiRequest<ApiSingleResponse>("/api/stones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const newStone: Stone = {
          id: result.data?.id ?? Date.now(),
          ...payload,
        };
        setStones((previous) => [...previous, newStone]);
        showSavedMessage("New stone added successfully.");
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save stone.");
      return;
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  // Delete
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this stone stock?"
    );

    if (!confirmed) return;

    try {
      await apiRequest<ApiSingleResponse>(`/api/stones/${id}`, {
        method: "DELETE",
      });
      setStones((previous) =>
        previous.filter((stone) => stone.id !== id)
      );
      showSavedMessage("Stone stock deleted.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete stone.");
    }
  };

  // Change stock directly
  const updateStock = (id: number, amount: number) => {
    setStones((previous) =>
      previous.map((stone) => {
        if (stone.id !== id) return stone;

        const newCount = Math.max(0, stone.count + amount);

        return {
          ...stone,
          count: newCount,
        };
      })
    );
  };

  // Save button - push all stock to DB
  const handleManualSave = async () => {
    if (stones.length === 0) {
      showSavedMessage("No stock to save.");
      return;
    }

    try {
      const result = await apiRequest<ApiBulkResponse>("/api/stones/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stones),
      });

      if (result.success !== false) {
        showSavedMessage(
          result.message ?? `All stock data saved (${result.count ?? stones.length}).`
        );
      } else {
        showSavedMessage(result.message ?? "Save failed.");
      }
    } catch (err) {
      showSavedMessage(
        err instanceof Error ? err.message : "Failed to save stock to DB."
      );
    }
  };

  const showSavedMessage = (message: string) => {
    setSavedMessage(message);

    setTimeout(() => {
      setSavedMessage("");
    }, 2500);
  };

  // Print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="stone-stock-page">

      {/* Header */}
      <div className="stone-header">

        <div>
          <div className="stone-title-row">
            <div className="stone-icon">💎</div>

            <div>
              <h1>Stone Stock Management</h1>
              <p>
                Manage jewellery stone inventory, stock and pricing
              </p>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="secondary-btn"
            onClick={handleManualSave}
          >
            💾 Save
          </button>

          <button
            className="print-btn"
            onClick={handlePrint}
          >
            🖨 Print Stock
          </button>

          <button
            className="add-btn"
            onClick={handleAdd}
          >
            ＋ Add Stone
          </button>
        </div>

      </div>

      {/* Save message */}
      {savedMessage && (
        <div className="save-message">
          ✓ {savedMessage}
        </div>
      )}

      {/* Summary Cards */}
      <div className="summary-grid">

        <div className="summary-card">
          <div className="summary-icon purple">
            💎
          </div>

          <div>
            <span>Total Stone Types</span>
            <strong>{totalTypes}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon blue">
            📦
          </div>

          <div>
            <span>Total Stone Count</span>
            <strong>{totalCount.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon green">
            💰
          </div>

          <div>
            <span>Total Stock Value</span>
            <strong>{formatCurrency(totalValue)}</strong>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange">
            📊
          </div>

          <div>
            <span>Showing Records</span>
            <strong>{filteredStones.length}</strong>
          </div>
        </div>

      </div>

      {/* Filters */}
      <div className="filter-card">

        <div className="search-box">
          <span>🔍</span>

          <input
            type="text"
            placeholder="Search stone name, type, size..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Stone Types</option>

          {stoneTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <button
          className="clear-btn"
          onClick={() => {
            setSearch("");
            setTypeFilter("All");
            setCategoryFilter("All");
          }}
        >
          Clear
        </button>

      </div>

      {/* Table */}
      <div className="stock-card">

        <div className="table-header">

          <div>
            <h2>Stone Inventory</h2>
            <p>
              {filteredStones.length} stone records available
            </p>
          </div>

          <div className="inventory-status">
            <span className="status-dot"></span>
            Stock Active
          </div>

        </div>

        <div className="table-wrapper">

          <table className="stone-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Stone Type</th>
                <th>Stone Name</th>
                <th>Stone Size</th>
                <th>Category</th>
                <th>Stock Count</th>
                <th>Price / Stone</th>
                <th>Total Value</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredStones.length === 0 ? (

                <tr>
                  <td
                    colSpan={9}
                    className="empty-state"
                  >
                    <div className="empty-icon">
                      💎
                    </div>

                    <strong>
                      No stone stock found
                    </strong>

                    <span>
                      Add a new stone or change your search.
                    </span>
                  </td>
                </tr>

              ) : (

                filteredStones.map((stone, index) => {

                  const total = stone.count * stone.price;

                  return (
                    <tr key={stone.id}>

                      <td>
                        <span className="row-number">
                          {index + 1}
                        </span>
                      </td>

                      <td>
                        <div className="stone-type-cell">

                          <div className="mini-stone">
                            💎
                          </div>

                          <strong>
                            {stone.stoneType}
                          </strong>

                        </div>
                      </td>

                      <td>
                        <span className="stone-name">
                          {stone.stoneName}
                        </span>
                      </td>

                      <td>
                        <span className="size-badge">
                          {stone.stoneSize}
                        </span>
                      </td>

                      <td>
                        <span className="category-badge">
                          {stone.stoneCategory}
                        </span>
                      </td>

                      <td>

                        <div className="stock-control">

                          <button
                            onClick={() =>
                              updateStock(stone.id, -1)
                            }
                            title="Decrease stock"
                          >
                            −
                          </button>

                          <strong>
                            {stone.count}
                          </strong>

                          <button
                            onClick={() =>
                              updateStock(stone.id, 1)
                            }
                            title="Increase stock"
                          >
                            +
                          </button>

                        </div>

                      </td>

                      <td>
                        <strong className="price">
                          {formatCurrency(stone.price)}
                        </strong>
                      </td>

                      <td>
                        <strong className="total-price">
                          {formatCurrency(total)}
                        </strong>
                      </td>

                      <td>

                        <div className="action-buttons">

                          <button
                            className="edit-btn"
                            onClick={() =>
                              handleEdit(stone)
                            }
                            title="Edit"
                          >
                            ✏️
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              handleDelete(stone.id)
                            }
                            title="Delete"
                          >
                            🗑
                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>

          </table>

        </div>

        {/* Table footer */}
        <div className="table-footer">

          <div>
            Total inventory value:
            <strong>
              {formatCurrency(totalValue)}
            </strong>
          </div>

          <div>
            Total stones:
            <strong>
              {totalCount.toLocaleString("en-IN")}
            </strong>
          </div>

        </div>

      </div>

      {/* Add/Edit Modal */}
      {showModal && (

        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowModal(false);
            }
          }}
        >

          <div className="stone-modal">

            <div className="modal-header">

              <div className="modal-title">

                <div className="modal-icon">
                  💎
                </div>

                <div>
                  <h2>
                    {editingId !== null
                      ? "Edit Stone Stock"
                      : "Add New Stone"}
                  </h2>

                  <p>
                    Enter jewellery stone information
                  </p>
                </div>

              </div>

              <button
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSave}>

              <div className="form-grid">

                {/* Stone Type */}
                <div className="form-group">

                  <label>
                    Stone Type
                    <span>*</span>
                  </label>

                  <select
                    name="stoneType"
                    value={form.stoneType}
                    onChange={handleChange}
                  >
                    <option value="">
                      Select stone type
                    </option>

                    <option value="Diamond">
                      Diamond
                    </option>

                    <option value="Ruby">
                      Ruby
                    </option>

                    <option value="Emerald">
                      Emerald
                    </option>

                    <option value="Sapphire">
                      Sapphire
                    </option>

                    <option value="Pearl">
                      Pearl
                    </option>

                    <option value="Amethyst">
                      Amethyst
                    </option>

                    <option value="Topaz">
                      Topaz
                    </option>

                    <option value="Garnet">
                      Garnet
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>

                {/* Stone Name */}
                <div className="form-group">

                  <label>
                    Stone Name
                    <span>*</span>
                  </label>

                  <input
                    type="text"
                    name="stoneName"
                    value={form.stoneName}
                    onChange={handleChange}
                    placeholder="Example: Round Brilliant"
                  />

                </div>

                {/* Stone Size */}
                <div className="form-group">

                  <label>
                    Stone Size
                    <span>*</span>
                  </label>

                  <input
                    type="text"
                    name="stoneSize"
                    value={form.stoneSize}
                    onChange={handleChange}
                    placeholder="Example: 2 mm"
                  />

                </div>

                {/* Category */}
                <div className="form-group">

                  <label>
                    Stone Category
                    <span>*</span>
                  </label>

                  <select
                    name="stoneCategory"
                    value={form.stoneCategory}
                    onChange={handleChange}
                  >
                    <option value="">
                      Select category
                    </option>

                    <option value="Premium">
                      Premium
                    </option>

                    <option value="Precious">
                      Precious
                    </option>

                    <option value="Semi Precious">
                      Semi Precious
                    </option>

                    <option value="Synthetic">
                      Synthetic
                    </option>

                    <option value="Artificial">
                      Artificial
                    </option>

                    <option value="Other">
                      Other
                    </option>

                  </select>

                </div>

                {/* Count */}
                <div className="form-group">

                  <label>
                    Stock Count
                    <span>*</span>
                  </label>

                  <input
                    type="number"
                    min="0"
                    name="count"
                    value={form.count}
                    onChange={handleChange}
                    placeholder="Enter stock count"
                  />

                </div>

                {/* Price */}
                <div className="form-group">

                <label>
                    Price / Stone
                    <span>*</span>
                </label>

                <div className="price-input">

                    <span>₹</span>

                    <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    />

                </div>

                </div>

              </div>

              {/* Preview */}
              <div className="calculation-box">

                <div>
                  <span>Stock</span>

                  <strong>
                    {Number(form.count || 0)}
                  </strong>
                </div>

                <div>
                  <span>Price</span>

                  <strong>
                    {formatCurrency(
                      Number(form.price || 0)
                    )}
                  </strong>
                </div>

                <div className="calculation-total">

                  <span>
                    Total Value
                  </span>

                  <strong>
                    {formatCurrency(
                      Number(form.count || 0) *
                        Number(form.price || 0)
                    )}
                  </strong>

                </div>

              </div>

              {/* Buttons */}
              <div className="modal-footer">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowModal(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                >
                  {editingId !== null
                    ? "✓ Update Stock"
                    : "✓ Save Stone"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Print Only Section */}
      <div className="print-report">

        <div className="print-header">

          <div>
            <h1>JEWELLERY STONE STOCK REPORT</h1>
            <p>
              Jewellery Stone Inventory Management
            </p>
          </div>

          <div className="print-date">
            <strong>
              Date
            </strong>

            <span>
              {new Date().toLocaleDateString("en-IN")}
            </span>
          </div>

        </div>

        <div className="print-summary">

          <div>
            <span>Total Stone Types</span>
            <strong>{totalTypes}</strong>
          </div>

          <div>
            <span>Total Stones</span>
            <strong>{totalCount}</strong>
          </div>

          <div>
            <span>Total Stock Value</span>
            <strong>{formatCurrency(totalValue)}</strong>
          </div>

        </div>

        <table className="print-table">

          <thead>

            <tr>
              <th>#</th>
              <th>Stone Type</th>
              <th>Stone Name</th>
              <th>Size</th>
              <th>Category</th>
              <th>Count</th>
              <th>Price</th>
              <th>Total Value</th>
            </tr>

          </thead>

          <tbody>

            {filteredStones.map((stone, index) => (

              <tr key={stone.id}>

                <td>{index + 1}</td>

                <td>{stone.stoneType}</td>

                <td>{stone.stoneName}</td>

                <td>{stone.stoneSize}</td>

                <td>{stone.stoneCategory}</td>

                <td>{stone.count}</td>

                <td>
                  {formatCurrency(stone.price)}
                </td>

                <td>
                  {formatCurrency(
                    stone.count * stone.price
                  )}
                </td>

              </tr>

            ))}

          </tbody>

          <tfoot>

            <tr>

              <td colSpan={5}>
                <strong>GRAND TOTAL</strong>
              </td>

              <td>
                <strong>
                  {totalCount}
                </strong>
              </td>

              <td></td>

              <td>
                <strong>
                  {formatCurrency(totalValue)}
                </strong>
              </td>

            </tr>

          </tfoot>

        </table>

        <div className="print-footer">
          <span>
            Jewellery Stone Stock Management
          </span>

          <span>
            Generated on{" "}
            {new Date().toLocaleString("en-IN")}
          </span>
        </div>

      </div>

    </div>
  );
};

export default StoneStock;