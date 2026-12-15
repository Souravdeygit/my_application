import React, { useMemo, useRef, useState } from "react";
import "./JewelleryDetails.css";

type JewelleryRow = {
  id: number;
  jewelleryType: string;
  stoneSize: number;
  stoneType: string;
  count: number;
  price: string | number;
  image: string;
};

const defaultImages = [
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&q=80",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80",
  "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=500&q=80",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80",
];

const initialRows: JewelleryRow[] = [
  {
    id: 1,
    jewelleryType: "Necklace",
    stoneSize: 24,
    stoneType: "Diamond",
    count: 24,
    price: 12500,
    image: defaultImages[0],
  },
  {
    id: 2,
    jewelleryType: "Ring",
    stoneSize: 8,
    stoneType: "Ruby",
    count: 8,
    price: 8500,
    image: defaultImages[1],
  },
  {
    id: 3,
    jewelleryType: "Earrings",
    stoneSize: 12,
    stoneType: "Emerald",
    count: 12,
    price: 6200,
    image: defaultImages[2],
  },
  {
    id: 4,
    jewelleryType: "Bracelet",
    stoneSize: 10,
    stoneType: "Diamond",
    count: 10,
    price: 9800,
    image: defaultImages[3],
  },
];

const jewelleryTypes = [
  "Necklace",
  "Ring",
  "Earrings",
  "Bracelet",
  "Bangle",
  "Pendant",
];

const stoneTypes = [
  "Diamond",
  "Ruby",
  "Emerald",
  "Sapphire",
  "Pearl",
  "Topaz",
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
};

const JewelleryDetails: React.FC = () => {
  const [rows, setRows] = useState<JewelleryRow[]>(initialRows);

  const fileInputs = useRef<Record<number, HTMLInputElement | null>>({});

  const getRowTotal = (row: JewelleryRow) => {
    return Number(row.count || 0) * Number(row.price || 0);
  };

  const totalCount = useMemo(() => {
    return rows.reduce(
      (sum, row) => sum + Number(row.count || 0),
      0
    );
  }, [rows]);

  const totalValue = useMemo(() => {
    return rows.reduce(
      (sum, row) => sum + getRowTotal(row),
      0
    );
  }, [rows]);

  const updateRow = (
    id: number,
    field: keyof JewelleryRow,
    value: string | number
  ) => {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === id
          ? {
              ...row,
              [field]: value,
            }
          : row
      )
    );
  };

  const addStone = () => {
    const newId =
      rows.length > 0
        ? Math.max(...rows.map((row) => row.id)) + 1
        : 1;

    const newRow: JewelleryRow = {
      id: newId,
      jewelleryType: "Necklace",
      stoneSize: 10,
      stoneType: "Diamond",
      count: 1,
      price: 0,
      image: defaultImages[0],
    };

    setRows((currentRows) => [
      ...currentRows,
      newRow,
    ]);
  };

  const deleteRow = (id: number) => {
    setRows((currentRows) =>
      currentRows.filter((row) => row.id !== id)
    );
  };

  /*
   * Change jewellery photo.
   *
   * FileReader is used instead of createObjectURL so that
   * the image can also be printed from the new print window.
   */
  const changePhoto = (
    id: number,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        return;
      }

      updateRow(id, "image", reader.result);
    };

    reader.readAsDataURL(file);

    event.target.value = "";
  };

  /*
   * PRINT REPORT
   *
   * This creates a separate clean A4 report.
   * No dropdowns, buttons or editable fields are printed.
   * Jewellery images ARE included.
   */
  const printJewelleryDetails = () => {
    const printWindow = window.open(
      "",
      "_blank",
      "width=1000,height=800"
    );

    if (!printWindow) {
      alert(
        "Please allow pop-ups in your browser to print the report."
      );
      return;
    }

    const today = new Date().toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }
    );

    const tableRows = rows
      .map(
        (row, index) => `
          <tr>
            <td class="serial">
              ${String(index + 1).padStart(2, "0")}
            </td>

            <td class="photo-cell">
              <img
                src="${row.image}"
                class="print-image"
                alt="${row.jewelleryType}"
              />
            </td>

            <td>
              ${row.jewelleryType}
            </td>

            <td>
              ${row.stoneSize} mm
            </td>

            <td>
              ${row.stoneType}
            </td>

            <td>
              ${row.count}
            </td>

            <td class="money">
              ${formatCurrency(Number(row.price || 0))}
            </td>

            <td class="money">
              ${formatCurrency(getRowTotal(row))}
            </td>
          </tr>
        `
      )
      .join("");

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>

      <html>

      <head>

        <meta charset="UTF-8" />

        <title>
          Jewellery Stone Details
        </title>

        <style>

          * {
            box-sizing: border-box;
          }

          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          html,
          body {
            margin: 0;
            padding: 0;
            background: #ffffff;
          }

          body {
            font-family:
              Arial,
              Helvetica,
              sans-serif;

            color: #111111;

            font-size: 9px;
          }

          .report {
            width: 100%;
          }


          /* ============================
             COMPANY HEADER
             ============================ */

          .company-header {
            text-align: center;

            padding-bottom: 7px;

            border-bottom:
              1px solid #777777;

            margin-bottom: 8px;
          }

          .company-name {
            margin: 0;

            font-family:
              Georgia,
              "Times New Roman",
              serif;

            font-size: 18px;

            font-weight: 700;

            letter-spacing: 0.5px;
          }

          .company-subtitle {
            margin-top: 2px;

            font-size: 7px;

            font-weight: 700;

            letter-spacing: 2px;
          }

          .report-title {
            margin: 7px 0 2px;

            font-family:
              Georgia,
              "Times New Roman",
              serif;

            font-size: 13px;

            font-weight: 700;
          }

          .generated {
            font-size: 7px;

            color: #666666;
          }


          /* ============================
             SUMMARY
             ============================ */

          .summary {
            width: 100%;

            border-collapse:
              collapse;

            margin-bottom: 9px;
          }

          .summary td {
            width: 33.33%;

            height: 42px;

            border:
              1px solid #777777;

            text-align: center;

            vertical-align: middle;
          }

          .summary-label {
            display: block;

            font-size: 6px;

            font-weight: 700;
          }

          .summary-value {
            display: block;

            margin-top: 4px;

            font-family:
              Georgia,
              "Times New Roman",
              serif;

            font-size: 11px;

            font-weight: 700;
          }


          /* ============================
             MAIN TABLE
             ============================ */

          .details-table {
            width: 100%;

            border-collapse:
              collapse;

            table-layout: fixed;
          }

          .details-table th,
          .details-table td {
            border:
              1px solid #777777;
          }

          .details-table th {
            height: 24px;

            padding:
              3px 4px;

            font-size: 6.5px;

            font-weight: 700;

            text-align: center;

            text-transform:
              uppercase;

            vertical-align: middle;
          }

          .details-table td {
            height: 53px;

            padding:
              3px 4px;

            font-size: 8px;

            text-align: center;

            vertical-align: middle;
          }


          /* ============================
             COLUMN WIDTH
             ============================ */

          .details-table th:nth-child(1) {
            width: 5%;
          }

          .details-table th:nth-child(2) {
            width: 13%;
          }

          .details-table th:nth-child(3) {
            width: 18%;
          }

          .details-table th:nth-child(4) {
            width: 11%;
          }

          .details-table th:nth-child(5) {
            width: 16%;
          }

          .details-table th:nth-child(6) {
            width: 9%;
          }

          .details-table th:nth-child(7) {
            width: 14%;
          }

          .details-table th:nth-child(8) {
            width: 14%;
          }


          /* ============================
             PRINT PHOTO
             ============================ */

          .photo-cell {
            padding: 3px !important;
          }

          .print-image {
            width: 48px;

            height: 44px;

            object-fit: cover;

            display: block;

            margin:
              0 auto;

            border:
              1px solid #aaaaaa;
          }


          .serial {
            font-size: 7px;
          }

          .money {
            font-weight: 600;

            white-space:
              nowrap;
          }


          /* ============================
             GRAND TOTAL
             ============================ */

          .grand-total td {
            height: 27px;

            font-weight: 700;

            background: #fafafa;
          }

          .grand-total-label {
            text-align: right !important;

            padding-right: 12px !important;
          }

          .grand-total-price {
            font-size: 9px;
          }


          /* ============================
             FOOTER
             ============================ */

          .report-footer {
            display: flex;

            justify-content:
              space-between;

            align-items: center;

            margin-top: 8px;

            padding-top: 6px;

            border-top:
              1px solid #777777;

            font-size: 6.5px;
          }

          .footer-total {
            font-weight: 700;

            font-size: 8px;
          }

          .footer-note {
            color: #555555;

            text-align: right;
          }


          /* ============================
             PRINT SETTINGS
             ============================ */

          @media print {

            html,
            body {
              width: 210mm;

              min-height: 297mm;

              background:
                #ffffff !important;
            }

            .report {
              width: 100%;
            }

            .details-table {
              page-break-inside:
                auto;
            }

            tr {
              page-break-inside:
                avoid;

              page-break-after:
                auto;
            }

            img {
              page-break-inside:
                avoid;
            }
          }

        </style>

      </head>


      <body>

        <div class="report">


          <!-- COMPANY HEADER -->

          <div class="company-header">

            <h1 class="company-name">
              YOUR JEWELLERY COMPANY
            </h1>

            <div class="company-subtitle">
              JEWELLERY MANUFACTURING
            </div>

            <div class="report-title">
              Stone Details Report
            </div>

            <div class="generated">
              Generated on: ${today}
            </div>

          </div>


          <!-- SUMMARY -->

          <table class="summary">

            <tr>

              <td>

                <span class="summary-label">
                  JEWELLERY ITEMS
                </span>

                <span class="summary-value">
                  ${rows.length}
                </span>

              </td>


              <td>

                <span class="summary-label">
                  TOTAL STONE COUNT
                </span>

                <span class="summary-value">
                  ${totalCount}
                </span>

              </td>


              <td>

                <span class="summary-label">
                  TOTAL STONE VALUE
                </span>

                <span class="summary-value">
                  ${formatCurrency(totalValue)}
                </span>

              </td>

            </tr>

          </table>


          <!-- MAIN TABLE -->

          <table class="details-table">

            <thead>

              <tr>

                <th>
                  #
                </th>

                <th>
                  Photo
                </th>

                <th>
                  Jewellery Type
                </th>

                <th>
                  Stone Size
                </th>

                <th>
                  Stone Type
                </th>

                <th>
                  Count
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

              ${tableRows}


              <!-- GRAND TOTAL -->

              <tr class="grand-total">

                <td
                  colspan="5"
                  class="grand-total-label"
                >
                  GRAND TOTAL
                </td>

                <td>
                  ${totalCount}
                </td>

                <td>
                  —
                </td>

                <td class="grand-total-price">
                  ${formatCurrency(totalValue)}
                </td>

              </tr>

            </tbody>

          </table>


          <!-- FOOTER -->

          <div class="report-footer">

            <div>

              Total Manufacturing Stone Cost:

              <span class="footer-total">
                ${formatCurrency(totalValue)}
              </span>

            </div>

            <div class="footer-note">

              This document contains the
              complete jewellery stone details.

            </div>

          </div>


        </div>


        <script>

          /*
           * Wait for all jewellery images
           * before opening print dialog.
           */

          window.onload = function () {

            const images =
              document.querySelectorAll("img");

            if (images.length === 0) {

              setTimeout(
                function () {
                  window.print();
                },
                300
              );

              return;
            }

            let loaded = 0;

            const checkLoaded = function () {

              loaded++;

              if (
                loaded >= images.length
              ) {

                setTimeout(
                  function () {
                    window.print();
                  },
                  300
                );

              }

            };

            images.forEach(
              function (image) {

                if (image.complete) {

                  checkLoaded();

                } else {

                  image.onload =
                    checkLoaded;

                  image.onerror =
                    checkLoaded;

                }

              }
            );

          };

        </script>


      </body>

      </html>
    `);

    printWindow.document.close();
  };

  return (
    <div className="jewellery-page">

      {/* ==============================
          PAGE HEADER
          ============================== */}

      <div className="page-header">

        <div>

          <div className="page-eyebrow">
            JEWELLERY MANUFACTURING
          </div>

          <h1>
            Stone Details
          </h1>

          <p>
            Manage jewellery types, stones,
            quantities and manufacturing costs.
          </p>

        </div>


        <div className="header-actions">

          <button
            className="print-button"
            onClick={printJewelleryDetails}
          >
            🖨 Print Details
          </button>

          <button
            className="add-button"
            onClick={addStone}
          >
            + Add Stone
          </button>

        </div>

      </div>


      {/* ==============================
          SUMMARY CARDS
          ============================== */}

      <div className="summary-cards">

        <div className="summary-card">

          <div className="summary-icon">
            ◇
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
              {totalCount}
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
              {formatCurrency(totalValue)}
            </strong>

          </div>

        </div>

      </div>


      {/* ==============================
          TABLE CARD
          ============================== */}

      <div className="table-card">

        <div className="table-header">

          <div>

            <div className="section-eyebrow">
              MANUFACTURING DETAILS
            </div>

            <h2>
              Jewellery Stone Details
            </h2>

            <p>
              Update stone information and
              pricing below.
            </p>

          </div>

          <div className="record-count">
            {rows.length} Records
          </div>

        </div>


        {/* ============================
            TABLE
            ============================ */}

        <div className="table-wrapper">

          <table className="stone-table">

            <thead>

              <tr>

                <th>
                  #
                </th>

                <th>
                  Photo
                </th>

                <th>
                  Jewellery Type
                </th>

                <th>
                  Stone Size
                </th>

                <th>
                  Stone Type
                </th>

                <th>
                  Count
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

              {rows.map(
                (row, index) => (

                  <tr key={row.id}>

                    {/* SERIAL */}

                    <td className="serial-cell">
                      {String(index + 1).padStart(
                        2,
                        "0"
                      )}
                    </td>


                    {/* PHOTO */}

                    <td className="photo-cell">

                      <div className="photo-container">

                        <img
                          src={row.image}
                          alt={
                            row.jewelleryType
                          }
                          className="jewellery-photo"
                        />


                        <button
                          type="button"
                          className="photo-change-button"
                          onClick={() =>
                            fileInputs.current[
                              row.id
                            ]?.click()
                          }
                          title="Change photo"
                        >
                          ✎
                        </button>


                        <input
                          ref={(element) => {
                            fileInputs.current[
                              row.id
                            ] = element;
                          }}
                          type="file"
                          accept="image/*"
                          className="hidden-file-input"
                          onChange={(event) =>
                            changePhoto(
                              row.id,
                              event
                            )
                          }
                        />

                      </div>

                    </td>


                    {/* JEWELLERY TYPE */}

                    <td>

                      <select
                        value={
                          row.jewelleryType
                        }
                        onChange={(event) =>
                          updateRow(
                            row.id,
                            "jewelleryType",
                            event.target.value
                          )
                        }
                      >

                        {jewelleryTypes.map(
                          (type) => (
                            <option
                              key={type}
                              value={type}
                            >
                              {type}
                            </option>
                          )
                        )}

                      </select>

                    </td>


                    {/* STONE SIZE */}

                    <td>

                      <div className="number-input">

                        <input
                          type="number"
                          min="0"
                          value={row.stoneSize}
                          onChange={(event) =>
                            updateRow(
                              row.id,
                              "stoneSize",
                              Number(
                                event.target.value
                              )
                            )
                          }
                        />

                        <span>
                          mm
                        </span>

                      </div>

                    </td>


                    {/* STONE TYPE */}

                    <td>

                      <select
                        value={
                          row.stoneType
                        }
                        onChange={(event) =>
                          updateRow(
                            row.id,
                            "stoneType",
                            event.target.value
                          )
                        }
                      >

                        {stoneTypes.map(
                          (type) => (
                            <option
                              key={type}
                              value={type}
                            >
                              {type}
                            </option>
                          )
                        )}

                      </select>

                    </td>


                    {/* COUNT */}

                    <td>

                      <input
                        className="small-number-input"
                        type="number"
                        min="0"
                        value={row.count}
                        onChange={(event) =>
                          updateRow(
                            row.id,
                            "count",
                            Number(
                              event.target.value
                            )
                          )
                        }
                      />

                    </td>


                    {/* PRICE */}

                    <td>

                      <div className="price-input">

                        <span>
                          ₹
                        </span>

                        <input
                          type="number"
                          min="0"
                          value={row.price}
                          onChange={(event) =>
                            updateRow(
                              row.id,
                              "price",
                              Number(
                                event.target.value
                              )
                            )
                          }
                        />

                      </div>

                    </td>


                    {/* TOTAL */}

                    <td className="total-price-cell">

                      {formatCurrency(
                        getRowTotal(row)
                      )}

                    </td>


                    {/* DELETE */}

                    <td>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() =>
                          deleteRow(row.id)
                        }
                        title="Delete row"
                      >
                        🗑
                      </button>

                    </td>

                  </tr>

                )
              )}

            </tbody>


            {/* GRAND TOTAL */}

            <tfoot>

              <tr>

                <td
                  colSpan={5}
                  className="grand-total-label"
                >
                  Grand Total
                </td>

                <td className="grand-total-count">
                  {totalCount}
                </td>

                <td>
                  —
                </td>

                <td className="grand-total-value">
                  {formatCurrency(
                    totalValue
                  )}
                </td>

                <td />

              </tr>

            </tfoot>

          </table>

        </div>


        {/* ==============================
            TABLE FOOTER
            ============================== */}

        <div className="table-footer">

          <div className="footer-note">
            * Stone prices are calculated
            based on quantity and unit price.
          </div>

          <div>
            Total Manufacturing Stone Cost:
            <strong>
              {formatCurrency(totalValue)}
            </strong>
          </div>

        </div>

      </div>

    </div>
  );
};

export default JewelleryDetails;