// Dynamic Razorpay Checkout loader (Test Mode).
// Uses ONLY the public Key ID (VITE_RAZORPAY_KEY_ID).
// NEVER put RAZORPAY_KEY_SECRET in .env or frontend code.

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID?.trim() || "";
const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

export const isRazorpayConfigured = Boolean(RAZORPAY_KEY_ID);

let scriptPromise = null;

function loadRazorpayScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay is only available in the browser."));
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Razorpay Checkout script."))
      );
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Failed to load Razorpay Checkout. Check your internet connection."));
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export async function openRazorpayCheckout({
  amountInRupees,
  description,
  customerName,
  customerEmail,
  customerPhone,
  receiptId,
}) {
  if (!RAZORPAY_KEY_ID) {
    throw new Error("Missing VITE_RAZORPAY_KEY_ID in .env.");
  }

  await loadRazorpayScript();

  const amountInPaise = Math.round(Number(amountInRupees) * 100);
  if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
    throw new Error("Invalid payment amount.");
  }

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: RAZORPAY_KEY_ID,
      amount: amountInPaise,
      currency: "INR",
      name: "QuickRent",
      description: description || "QuickRent Rental Booking",
      prefill: {
        name: customerName || "",
        email: customerEmail || "",
        contact: customerPhone || "",
      },
      notes: {
        receipt_id: receiptId || "",
      },
      theme: {
        color: "#09090B",
      },
      modal: {
        ondismiss: () => {
          reject(new Error("Payment was cancelled before completion."));
        },
      },
      handler: (response) => {
        resolve({
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id || null,
          signature: response.razorpay_signature || null,
        });
      },
    });

    rzp.on("payment.failed", (resp) => {
      reject(
        new Error(
          resp?.error?.description || "Payment failed. Please try another method."
        )
      );
    });

    rzp.open();
  });
}
