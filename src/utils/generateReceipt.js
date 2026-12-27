// Generates an Amazon/Flipkart-style print-ready Tax Invoice + Payment Receipt PDF.
// Document order:
//   1. Tax Invoice (Order & billing details, itemized charges, delivery/pickup address)
//   2. Payment Receipt (Transaction reference, payment method, status, refund terms)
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
    day: "numeric",
    month: "short",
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

  const now = new Date().toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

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

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>QuickRent Invoice ${invoiceNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #09090b; background: #fff; line-height: 1.45; font-size: 13px; }
    .doc { max-width: 780px; margin: 0 auto; padding: 36px 40px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #09090b; padding-bottom: 18px; margin-bottom: 22px; }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: -0.03em; }
    .brand span { color: #09090b; }
    .brand-sub { font-size: 11px; color: #6b7280; margin-top: 2px; }
    .doc-meta { text-align: right; }
    .doc-title { font-size: 15px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #09090b; }
    .doc-meta p { font-size: 12px; color: #4b5563; margin-top: 2px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 22px; }
    .box { border: 1px solid #e5e7eb; border-radius: 6px; padding: 12px 14px; background: #f9fafb; }
    .box-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #6b7280; margin-bottom: 6px; }
    .box p { font-size: 12px; color: #09090b; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 18px; border: 1px solid #e5e7eb; }
    th { background: #09090b; color: #fff; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; padding: 10px 12px; text-align: left; }
    th.num, td.num { text-align: right; font-variant-numeric: tabular-nums; }
    td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
    tr.subtotal td { background: #f9fafb; }
    tr.grand td { background: #f4f4f5; border-top: 2px solid #09090b; border-bottom: none; font-size: 14px; font-weight: 700; color: #09090b; }
    .receipt-card { margin-top: 28px; border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden; }
    .receipt-head { background: #f3f4f6; padding: 10px 14px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
    .receipt-head h2 { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
    .status-pill { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; }
    .receipt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; padding: 14px; font-size: 12px; }
    .kv { display: flex; justify-content: space-between; border-bottom: 1px dashed #e5e7eb; padding: 4px 0; gap: 12px; }
    .kv span:first-child { color: #6b7280; }
    .kv strong { color: #09090b; text-align: right; font-variant-numeric: tabular-nums; }
    .terms { margin-top: 22px; padding-top: 14px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280; line-height: 1.6; }
    .footer { margin-top: 18px; display: flex; justify-content: space-between; font-size: 11px; color: #6b7280; }
    @media print { .doc { padding: 18px 20px; } }
  </style>
</head>
<body>
  <div class="doc">
    <div class="top">
      <div>
        <div class="brand">Quick<span>Rent</span></div>
        <div class="brand-sub">Local Product Rental Marketplace · support@quickrent.in</div>
      </div>
      <div class="doc-meta">
        <div class="doc-title">Tax Invoice</div>
        <p><strong>Invoice No:</strong> ${invoiceNumber}</p>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Invoice Date:</strong> ${escapeHtml(now)}</p>
      </div>
    </div>

    <div class="grid-3">
      <div class="box">
        <div class="box-label">Rented By (Owner)</div>
        <p><strong>${ownerName}</strong><br />City: ${itemCity}<br />Category: ${itemCategory}</p>
      </div>
      <div class="box">
        <div class="box-label">Billing Details (Customer)</div>
        <p><strong>${renterName}</strong><br />${renterEmail}<br />Phone: ${renterPhone}</p>
      </div>
      <div class="box">
        <div class="box-label">${fulfillmentLabel} Address</div>
        <p>${addressHtml}</p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:46%;">Description</th>
          <th>Period / Qty</th>
          <th class="num">Unit Rate</th>
          <th class="num">Amount (INR)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong>${itemTitle}</strong><br />
            <span style="font-size:11px;color:#6b7280;">Condition: ${itemCondition} · ${startDate} to ${endDate}</span>
          </td>
          <td>${days} day${days > 1 ? "s" : ""}</td>
          <td class="num">₹${dailyRate.toFixed(2)}</td>
          <td class="num">₹${totalPrice.toFixed(2)}</td>
        </tr>
        <tr class="subtotal">
          <td colspan="3">Fulfillment Fee (${fulfillmentLabel})</td>
          <td class="num">${deliveryFee === 0 ? "Free" : `₹${deliveryFee.toFixed(2)}`}</td>
        </tr>
        <tr class="subtotal">
          <td colspan="3">Platform Service Fee (2%)</td>
          <td class="num">₹${platformFee.toFixed(2)}</td>
        </tr>
        <tr class="subtotal">
          <td colspan="3">Refundable Security Deposit (returned post inspection)</td>
          <td class="num">₹${deposit.toFixed(2)}</td>
        </tr>
        <tr class="grand">
          <td colspan="3">Total Paid</td>
          <td class="num" style="color:#09090b;">₹${grandTotal.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>

    <div class="receipt-card">
      <div class="receipt-head">
        <h2>Payment Receipt &amp; Fulfillment Summary</h2>
        <span class="status-pill">${paymentStatus.toUpperCase()}</span>
      </div>
      <div class="receipt-grid">
        <div class="kv"><span>Payment Reference</span><strong>${paymentId}</strong></div>
        <div class="kv"><span>Payment Method</span><strong>${paymentMethod}</strong></div>
        <div class="kv"><span>Fulfillment Mode</span><strong>${fulfillmentLabel}</strong></div>
        <div class="kv"><span>Time Slot</span><strong>${deliverySlot}</strong></div>
        <div class="kv"><span>Rental Start Date</span><strong>${startDate}</strong></div>
        <div class="kv"><span>Return Due Date</span><strong>${endDate}</strong></div>
      </div>
    </div>

    <div class="terms">
      <strong>Notes &amp; Refund Policy:</strong>
      The refundable security deposit of ₹${deposit.toFixed(2)} will be returned to the customer after the product is returned on or before ${endDate} and passes condition inspection. Please verify all accessories during handover.
    </div>

    <div class="footer">
      <span>This is a computer-generated invoice and payment receipt. No signature is required.</span>
      <span>Order Ref: ${orderId}</span>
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
