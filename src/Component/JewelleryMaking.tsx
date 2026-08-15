import React, { useMemo, useState } from "react";
import "./JewelleryMaking.css";

type JewelleryRow = {
  id: number;
  jewelleryType: string;
  stoneType: string;
  stoneCount: number;
  stonePrice: number;
};

const initialRows: JewelleryRow[] = [
  {
    id: 1,
    jewelleryType: "Necklace",
    stoneType: "Diamond",
    stoneCount: 24,
    stonePrice: 12500,
  },
  {
    id: 2,
    jewelleryType: "Ring",
    stoneType: "Ruby",
    stoneCount: 8,
    stonePrice: 8500,
  },
  {
    id: 3,
    jewelleryType: "Earrings",
    stoneType: "Emerald",
    stoneCount: 12,
    stonePrice: 6200,
  },
  {
    id: 4,
    jewelleryType: "Bracelet",
    stoneType: "Diamond",
    stoneCount: 16,
    stonePrice: 9800,
  },
];

const JewelleryMaking: React.FC = () => {
  const [rows, setRows] = useState<JewelleryRow[]>(initialRows);

  // =====================================================
  // UPDATE ROW
  // =====================================================

  const updateRow = (
    id: number,
    field: keyof JewelleryRow,
    value: string | number
  ) => {
    setRows((currentRows) =>
      currentRows.map((row) => {
        if (row.id !== id) {
          return row;
        }

        return {
          ...row,
          [field]:
            field === "stoneCount" || field === "stonePrice"
              ? Number(value)
              : value,
        };
      })
    );
  };

  // =====================================================
  // ADD NEW ROW
  // =====================================================

  const addRow = () => {
    const newRow: JewelleryRow = {
      id: Date.now(),
      jewelleryType: "Necklace",
      stoneType: "Diamond",
      stoneCount: 1,
      stonePrice: 0,
    };

    setRows((currentRows) => [...currentRows, newRow]);
  };

  // =====================================================
  // DELETE ROW
  // =====================================================

  const deleteRow = (id: number) => {
    setRows((currentRows) =>
      currentRows.filter((row) => row.id !== id)
    );
  };

  // =====================================================
  // ROW TOTAL
  // =====================================================

  const getRowTotal = (row: JewelleryRow): number => {
    return Number(row.stoneCount) * Number(row.stonePrice);
  };

  // =====================================================
  // TOTAL STONE COUNT
  // =====================================================

  const totalStoneCount = useMemo(() => {
    return rows.reduce(
      (total, row) => total + Number(row.stoneCount),
      0
    );
  }, [rows]);

  // =====================================================
  // GRAND TOTAL
  // =====================================================

  const grandTotal = useMemo(() => {
    return rows.reduce(
      (total, row) => total + getRowTotal(row),
      0
    );
  }, [rows]);

  // =====================================================
  // FORMAT CURRENCY
  // =====================================================

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // =====================================================
  // PRINT
  // =====================================================

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="jewellery-page">

      {/* =================================================
          NORMAL SCREEN CONTENT
      ================================================= */}

      <div className="screen-content">

        {/* ================= HEADER ================= */}

        <div className="jewellery-header">

          <div>
            <span className="page-label">
              JEWELLERY MANUFACTURING
            </span>

            <h1>
              Stone Details
            </h1>

            <p>
              Manage jewellery types, stones, quantities
              and manufacturing costs.
            </p>
          </div>


          <div className="header-actions">

            {/* PRINT BUTTON */}

            <button
              type="button"
              className="print-btn"
              onClick={handlePrint}
            >
              🖨️ Print Details
            </button>


            {/* ADD BUTTON */}

            <button
              type="button"
              className="add-stone-btn"
              onClick={addRow}
            >
              <span>+</span>
              Add Stone
            </button>

          </div>

        </div>


        {/* =================================================
            SUMMARY CARDS
        ================================================= */}

        <div className="summary-grid">

          <div className="summary-card">

            <div className="summary-icon">
              ♢
            </div>

            <div>
              <span>
                Total Jewellery Items
              </span>

              <strong>
                {rows.length}
              </strong>
            </div>

          </div>


          <div className="summary-card">

            <div className="summary-icon">
              ◇
            </div>

            <div>
              <span>
                Total Stone Count
              </span>

              <strong>
                {totalStoneCount}
              </strong>
            </div>

          </div>


          <div className="summary-card">

            <div className="summary-icon">
              ₹
            </div>

            <div>
              <span>
                Total Stone Value
              </span>

              <strong>
                {formatCurrency(grandTotal)}
              </strong>
            </div>

          </div>

        </div>


        {/* =================================================
            TABLE CARD
        ================================================= */}

        <div className="stone-card">

          {/* TABLE HEADER */}

          <div className="stone-card-header">

            <div>

              <span className="section-label">
                MANUFACTURING DETAILS
              </span>

              <h2>
                Jewellery Stone Details
              </h2>

              <p>
                Update stone information and pricing below.
              </p>

            </div>


            <div className="record-count">
              {rows.length} Records
            </div>

          </div>


          {/* =================================================
              EDITABLE TABLE
          ================================================= */}

          <div className="table-wrapper">

            <table className="stone-table">

              <thead>

                <tr>

                  <th>
                    #
                  </th>

                  <th>
                    Jewellery Type
                  </th>

                  <th>
                    Stone Type
                  </th>

                  <th>
                    Stone Count
                  </th>

                  <th>
                    Stone Price
                  </th>

                  <th>
                    Total Price
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {rows.map((row, index) => (

                  <tr key={row.id}>

                    {/* NUMBER */}

                    <td>

                      <span className="row-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                    </td>


                    {/* JEWELLERY TYPE */}

                    <td>

                      <select
                        value={row.jewelleryType}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            "jewelleryType",
                            e.target.value
                          )
                        }
                      >

                        <option value="Necklace">
                          Necklace
                        </option>

                        <option value="Ring">
                          Ring
                        </option>

                        <option value="Earrings">
                          Earrings
                        </option>

                        <option value="Bracelet">
                          Bracelet
                        </option>

                        <option value="Bangle">
                          Bangle
                        </option>

                        <option value="Pendant">
                          Pendant
                        </option>

                        <option value="Anklet">
                          Anklet
                        </option>

                      </select>

                    </td>


                    {/* STONE TYPE */}

                    <td>

                      <select
                        value={row.stoneType}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            "stoneType",
                            e.target.value
                          )
                        }
                      >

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

                        <option value="Topaz">
                          Topaz
                        </option>

                        <option value="Amethyst">
                          Amethyst
                        </option>

                      </select>

                    </td>


                    {/* STONE COUNT */}

                    <td>

                      <input
                        type="number"
                        min="0"
                        value={row.stoneCount}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            "stoneCount",
                            e.target.value
                          )
                        }
                      />

                    </td>


                    {/* STONE PRICE */}

                    <td>

                      <div className="price-input">

                        <span>
                          ₹
                        </span>

                        <input
                          type="number"
                          min="0"
                          value={row.stonePrice}
                          onChange={(e) =>
                            updateRow(
                              row.id,
                              "stonePrice",
                              e.target.value
                            )
                          }
                        />

                      </div>

                    </td>


                    {/* TOTAL PRICE */}

                    <td>

                      <span className="row-total">
                        {formatCurrency(
                          getRowTotal(row)
                        )}
                      </span>

                    </td>


                    {/* DELETE */}

                    <td>

                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() =>
                          deleteRow(row.id)
                        }
                        title="Delete"
                      >
                        🗑️
                      </button>

                    </td>

                  </tr>

                ))}


                {/* =================================================
                    GRAND TOTAL
                ================================================= */}

                <tr className="grand-total-row">

                  <td
                    colSpan={3}
                    className="grand-total-label"
                  >
                    Grand Total
                  </td>


                  <td className="grand-count">

                    {totalStoneCount}

                  </td>


                  <td>
                    —
                  </td>


                  <td className="grand-total">

                    {formatCurrency(grandTotal)}

                  </td>


                  <td>
                  </td>

                </tr>

              </tbody>

            </table>

          </div>


          {/* TABLE FOOTER */}

          <div className="table-footer">

            <span>
              ✦ Stone prices are calculated based on
              quantity × unit stone price.
            </span>


            <div className="footer-total">

              <span>
                Total Manufacturing Stone Cost
              </span>

              <strong>
                {formatCurrency(grandTotal)}
              </strong>

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          PRINT-ONLY CONTENT

          This is intentionally separate from the editable
          table. The browser will print this table exactly.
      ===================================================== */}

      <div className="print-content">

        {/* COMPANY HEADER */}

        <div className="print-company-header">

          <h1>
            YOUR JEWELLERY COMPANY
          </h1>

          <p>
            JEWELLERY MANUFACTURING
          </p>

          <div className="print-line"></div>

          <h2>
            Stone Details Report
          </h2>

          <span>
            Generated on:{" "}
            {new Date().toLocaleDateString("en-IN")}
          </span>

        </div>


        {/* PRINT SUMMARY */}

        <div className="print-summary">

          <div>
            <span>
              Jewellery Items
            </span>

            <strong>
              {rows.length}
            </strong>
          </div>


          <div>
            <span>
              Total Stone Count
            </span>

            <strong>
              {totalStoneCount}
            </strong>
          </div>


          <div>
            <span>
              Total Stone Value
            </span>

            <strong>
              {formatCurrency(grandTotal)}
            </strong>
          </div>

        </div>


        {/* =================================================
            FULL PRINT TABLE
        ================================================= */}

        <table className="print-table">

          <thead>

            <tr>

              <th>
                #
              </th>

              <th>
                Jewellery Type
              </th>

              <th>
                Stone Type
              </th>

              <th>
                Stone Count
              </th>

              <th>
                Stone Price
              </th>

              <th>
                Total Price
              </th>

            </tr>

          </thead>


          <tbody>

            {rows.map((row, index) => (

              <tr key={`print-${row.id}`}>

                <td>
                  {String(index + 1).padStart(2, "0")}
                </td>

                <td>
                  {row.jewelleryType}
                </td>

                <td>
                  {row.stoneType}
                </td>

                <td className="print-number">
                  {row.stoneCount}
                </td>

                <td className="print-price">
                  {formatCurrency(row.stonePrice)}
                </td>

                <td className="print-price">
                  {formatCurrency(
                    getRowTotal(row)
                  )}
                </td>

              </tr>

            ))}


            {/* PRINT GRAND TOTAL */}

            <tr className="print-grand-total">

              <td
                colSpan={3}
              >
                GRAND TOTAL
              </td>

              <td>
                {totalStoneCount}
              </td>

              <td>
                —
              </td>

              <td>
                {formatCurrency(grandTotal)}
              </td>

            </tr>

          </tbody>

        </table>


        {/* PRINT FOOTER */}

        <div className="print-footer">

          <div>
            <strong>
              Total Manufacturing Stone Cost:
            </strong>

            <span>
              {formatCurrency(grandTotal)}
            </span>
          </div>

          <div>
            This document contains the complete
            jewellery stone details.
          </div>

        </div>

      </div>

    </div>
  );
};

export default JewelleryMaking;