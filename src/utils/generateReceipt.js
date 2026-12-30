// Generates a traditional Amazon / Flipkart style single-page A4 Tax Invoice PDF.
// All dynamic values are HTML-escaped to prevent XSS.

function escapeHtml(value) {
  return String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(date) {
  if (!date) return "-";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatAddress(rental) {
  const addr = rental.deliveryAddress;
  if (!addr) {
    return `Self Pickup in ${escapeHtml(rental.itemCity || "-")}<br />Exact address shared upon owner confirmation.`;
  }
  const parts = [
    escapeHtml(addr.line),
    addr.landmark ? escapeHtml(addr.landmark) : "",
    `${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} - ${escapeHtml(addr.pincode)}`,
  ].filter(Boolean);
  return parts.join("<br />");
}

function amountToWords(num) {
  const n = Math.round(Number(num) || 0);
  if (n === 0) return "Zero Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const twoDigits = (x) =>
    x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ""}`;

  const threeDigits = (x) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
    return `${h ? `${ones[h]} Hundred${r ? " " : ""}` : ""}${r ? twoDigits(r) : ""}`;
  };

  let rem = n;
  const parts = [];
  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rem) parts.push(threeDigits(rem));

  return `INR ${parts.join(" ")} Only`;
}

export function generateReceiptPDF(rental) {
  if (!rental) return;

  const days = Number(rental.days) || 1;
  const totalPrice = Number(rental.totalPrice ?? rental.rent_total) || 0;
  const deliveryFee = Number(rental.deliveryFee) || 0;
  const deposit = Number(rental.deposit) || 0;
  const platformFee = Number(rental.platformFee ?? rental.platform_fee) || 0;
  const grandTotal =
    Number(rental.grandTotal ?? rental.grand_total) ||
    totalPrice + deliveryFee + deposit + platformFee;
  const dailyRate =
    Number(rental.itemPrice ?? rental.price_per_day) ||
    Math.round(totalPrice / days);

  const nowDate = formatDate(new Date());
  const orderId = escapeHtml(rental.receiptId || rental.receipt_id || "-");
  const invoiceNumber = escapeHtml(
    rental.invoiceNumber || `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`
  );
  const itemTitle = escapeHtml(rental.itemTitle || rental.item_title || "Rental Item");
  const itemCategory = escapeHtml(rental.itemCategory || rental.item_category || "-");
  const itemCity = escapeHtml(rental.itemCity || rental.item_city || "-");
  const itemCondition = escapeHtml(rental.itemCondition || rental.item_condition || "-");
  const ownerName = escapeHtml(rental.ownerName || "QuickRent Partner");
  const renterName = escapeHtml(rental.renterName || rental.renter_name || "-");
  const renterEmail = escapeHtml(rental.renterEmail || rental.renter_email || "-");
  const renterPhone = escapeHtml(rental.renterPhone || rental.renter_phone || "-");
  const paymentId = escapeHtml(rental.paymentId || rental.payment_id || "-");
  const paymentMethod = escapeHtml(
    rental.paymentMethod || rental.payment_method || "Razorpay (Preview Mode)"
  );
  const paymentStatus = escapeHtml(rental.paymentStatus || rental.payment_status || "Paid");
  const startDate = escapeHtml(formatDate(rental.startDate || rental.start_date));
  const endDate = escapeHtml(formatDate(rental.endDate || rental.end_date));
  const fulfillmentLabel =
    rental.deliveryMethod === "delivery" ? "Home Delivery" : "Self Pickup";
  const deliverySlot = escapeHtml(rental.deliverySlot || "Coordinate with owner");
  const addressHtml = formatAddress(rental);
  const words = escapeHtml(amountToWords(grandTotal));

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>QuickRent Invoice ${invoiceNumber}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #000;
      background: #fff;
      font-size: 11px;
      line-height: 1.4;
    }
    .sheet {
      width: 100%;
      max-width: 760px;
      margin: 0 auto;
      border: 1px solid #000;
      padding: 14px 16px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 10px;
      border-bottom: 1px solid #000;
      margin-bottom: 10px;
    }
    .brand {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .brand-sub { font-size: 10px; color: #333; margin-top: 2px; }
    .doc-right { text-align: right; }
    .doc-title { font-size: 12px; font-weight: 700; }
    .doc-sub { font-size: 10px; color: #333; }

    .addr-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
    }
    .addr-table td {
      width: 50%;
      vertical-align: top;
      padding: 4px 6px 8px 0;
    }
    .addr-table td.right {
      text-align: right;
      padding: 4px 0 8px 6px;
    }
    .label {
      font-size: 10px;
      font-weight: 700;
      margin-bottom: 2px;
      display: block;
    }

    .meta-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      border-top: 1px solid #000;
      border-bottom: 1px solid #000;
    }
    .meta-table td {
      padding: 6px 8px;
      vertical-align: top;
      font-size: 10.5px;
      border-right: 1px solid #000;
    }
    .meta-table td:last-child { border-right: none; }

    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 0;
      border: 1px solid #000;
    }
    .items-table th {
      background: #e8e8e8;
      border: 1px solid #000;
      padding: 6px 7px;
      font-size: 10px;
      font-weight: 700;
      text-align: left;
    }
    .items-table td {
      border: 1px solid #000;
      padding: 6px 7px;
      font-size: 10.5px;
      vertical-align: top;
    }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .center { text-align: center; }

    .total-row td {
      font-weight: 700;
      font-size: 11px;
      background: #f5f5f5;
    }
    .words-row td {
      font-size: 10.5px;
      padding: 6px 7px;
      border: 1px solid #000;
      border-top: none;
    }
    .pay-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
      border: 1px solid #000;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .pay-table th {
      background: #e8e8e8;
      border: 1px solid #000;
      padding: 5px 7px;
      font-size: 10px;
      text-align: left;
    }
    .pay-table td {
      border: 1px solid #000;
      padding: 5px 7px;
      font-size: 10px;
      width: 25%;
    }
    .sig-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 12px;
      padding-top: 8px;
      border-top: 1px solid #000;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .terms {
      width: 64%;
      font-size: 9.5px;
      color: #222;
      line-height: 1.45;
    }
    .sig {
      width: 32%;
      text-align: right;
      font-size: 10px;
    }
    .sig-box {
      font-weight: 700;
      margin-bottom: 18px;
    }
    .foot-note {
      margin-top: 8px;
      text-align: center;
      font-size: 9px;
      color: #444;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">QuickRent</div>
        <div class="brand-sub">support@quickrent.in | Local Product Rental Marketplace</div>
      </div>
      <div class="doc-right">
        <div class="doc-title">Tax Invoice / Bill of Supply / Cash Memo</div>
        <div class="doc-sub">(Original for Recipient)</div>
      </div>
    </div>

    <table class="addr-table">
      <tr>
        <td>
          <span class="label">Sold / Rented By:</span>
          <strong>${ownerName}</strong><br />
          City: ${itemCity}<br />
          Category: ${itemCategory}
        </td>
        <td class="right">
          <span class="label">Billing Address:</span>
          <strong>${renterName}</strong><br />
          ${renterEmail}<br />
          Phone: ${renterPhone}
        </td>
      </tr>
      <tr>
        <td>
          <span class="label">Place of Supply:</span>
          ${itemCity}
        </td>
        <td class="right">
          <span class="label">${fulfillmentLabel} Address:</span>
          ${addressHtml}
        </td>
      </tr>
    </table>

    <table class="meta-table">
      <tr>
        <td><strong>Order Number:</strong> ${orderId}</td>
        <td><strong>Order Date:</strong> ${escapeHtml(nowDate)}</td>
        <td><strong>Invoice Number:</strong> ${invoiceNumber}</td>
        <td><strong>Invoice Date:</strong> ${escapeHtml(nowDate)}</td>
      </tr>
    </table>

    <table class="items-table">
      <thead>
        <tr>
          <th class="center" style="width:6%;">Sl.</th>
          <th style="width:46%;">Description</th>
          <th class="num" style="width:14%;">Unit Price</th>
          <th class="center" style="width:14%;">Qty / Days</th>
          <th class="num" style="width:20%;">Total Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center">1</td>
          <td>
            <strong>${itemTitle}</strong><br />
            Condition: ${itemCondition} | Rental Period: ${startDate} to ${endDate}
          </td>
          <td class="num">₹${dailyRate.toFixed(2)}</td>
          <td class="center">${days} day${days > 1 ? "s" : ""}</td>
          <td class="num">₹${totalPrice.toFixed(2)}</td>
        </tr>
        <tr>
          <td class="center">2</td>
          <td>Fulfillment Charge (${fulfillmentLabel})</td>
          <td class="num">-</td>
          <td class="center">1</td>
          <td class="num">${deliveryFee === 0 ? "₹0.00" : `₹${deliveryFee.toFixed(2)}`}</td>
        </tr>
        <tr>
          <td class="center">3</td>
          <td>Platform Service Fee (2%)</td>
          <td class="num">-</td>
          <td class="center">1</td>
          <td class="num">₹${platformFee.toFixed(2)}</td>
        </tr>
        <tr>
          <td class="center">4</td>
          <td>Refundable Security Deposit (returned after inspection)</td>
          <td class="num">-</td>
          <td class="center">1</td>
          <td class="num">₹${deposit.toFixed(2)}</td>
        </tr>
        <tr class="total-row">
          <td colspan="4" style="text-align:right;">TOTAL:</td>
          <td class="num">₹${grandTotal.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>

    <table style="width:100%;border-collapse:collapse;">
      <tr class="words-row">
        <td><strong>Amount in Words:</strong> ${words}</td>
      </tr>
    </table>

    <table class="pay-table">
      <thead>
        <tr>
          <th colspan="4">Payment &amp; Fulfillment Details</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Transaction ID</strong><br />${paymentId}</td>
          <td><strong>Payment Mode</strong><br />${paymentMethod}</td>
          <td><strong>Fulfillment / Slot</strong><br />${fulfillmentLabel}<br />${deliverySlot}</td>
          <td><strong>Status</strong><br /><strong>${paymentStatus.toUpperCase()}</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="sig-row">
      <div class="terms">
        <strong>Terms &amp; Security Deposit Note:</strong><br />
        The refundable security deposit of ₹${deposit.toFixed(2)} is returned after the item is handed back on or before ${endDate} in the stated condition. Please inspect all accessories at handover.
      </div>
      <div class="sig">
        <div class="sig-box">For QuickRent Marketplace</div>
        <div>Authorized Signatory</div>
      </div>
    </div>

    <div class="foot-note">
      This is a computer-generated invoice and does not require a physical signature.
    </div>
  </div>
</body>
</html>`;

  const win = window.open("", "_blank", "width=880,height=920");
  if (!win) {
    alert("Popup blocked. Please allow popups to download or print your invoice.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}
