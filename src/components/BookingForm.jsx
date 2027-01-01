import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Truck,
  Store,
  ShieldCheck,
  CreditCard,
  Check,
  Package,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAuth, useApp } from "../context/AuthContext";
import { isRazorpayConfigured, openRazorpayCheckout } from "../utils/razorpay";

const DELIVERY_FEE = 99;
const DELIVERY_SLOTS = [
  "Morning (9:00 AM - 12:00 PM)",
  "Afternoon (12:00 PM - 4:00 PM)",
  "Evening (4:00 PM - 8:00 PM)",
];

const STEPS = [
  { id: 1, label: "Dates & Contact" },
  { id: 2, label: "Delivery & Address" },
  { id: 3, label: "Review & Pay" },
];

export default function BookingForm({ item, onClose, onSuccess }) {
  const { user } = useAuth();
  const { rentItem } = useApp();
  const today = new Date().toISOString().split("T")[0];

  const [step, setStep] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    startDate: today,
    endDate: "",
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    message: "",
    deliveryMethod: "delivery",
    addressLine: "",
    landmark: "",
    city: user?.city || item.city || "",
    state: "Maharashtra",
    pincode: "",
    deliverySlot: DELIVERY_SLOTS[0],
  });

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const days =
    form.startDate && form.endDate
      ? Math.max(
          0,
          Math.ceil(
            (new Date(form.endDate) - new Date(form.startDate)) / 86400000
          )
        )
      : 0;

  const pricePerDay = Number(item.price) || 0;
  const rentTotal = days * pricePerDay;
  const deliveryFee = form.deliveryMethod === "delivery" ? DELIVERY_FEE : 0;
  const platformFee = Math.round(rentTotal * 0.02 * 100) / 100;
  const deposit = Number(item.deposit) || 0;
  const grandTotal = rentTotal + deliveryFee + deposit + platformFee;

  const validateStep1 = () => {
    const e = {};
    if (!form.startDate) e.startDate = "Select a start date.";
    if (!form.endDate) e.endDate = "Select an end date.";
    else if (days <= 0) e.endDate = "End date must be after start date.";
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!/^[0-9]{10}$/.test(form.phone)) {
      e.phone = "Enter a valid 10-digit phone number.";
    }
    if (!form.email.trim()) {
      e.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      e.email = "Enter a valid email address.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    if (form.deliveryMethod === "pickup") {
      setErrors({});
      return true;
    }
    const e = {};
    if (!form.addressLine.trim()) {
      e.addressLine = "Full street address is required for home delivery.";
    }
    if (!form.city.trim()) e.city = "City is required.";
    if (!form.state.trim()) e.state = "State is required.";
    if (!/^[0-9]{6}$/.test(form.pincode)) {
      e.pincode = "Enter a valid 6-digit PIN code.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (step === 2 && validateStep2()) {
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePayNow = async () => {
    setPaymentError("");
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!agreedToPolicy) {
      setErrors((prev) => ({
        ...prev,
        agreedToPolicy: "Please agree to the Return, Late Fee & Refund Policy before continuing.",
      }));
      return;
    }

    const receiptSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
    const receiptId = `QR-${receiptSuffix}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

    setPaying(true);
    try {
      let paymentId = `PAY_${String(Date.now()).slice(-10)}`;
      let paymentOrderId = null;
      let paymentMethod = "Razorpay (Preview Mode)";

      if (isRazorpayConfigured) {
        const result = await openRazorpayCheckout({
          amountInRupees: grandTotal,
          description: `${item.title} (${days} day${days > 1 ? "s" : ""})`,
          customerName: form.name.trim(),
          customerEmail: form.email.trim(),
          customerPhone: form.phone,
          receiptId,
        });
        paymentId = result.paymentId;
        paymentOrderId = result.orderId;
        paymentMethod = "Razorpay (Test Mode)";
      }

      const receipt = await rentItem({
        receiptId,
        invoiceNumber,
        itemId: item.id,
        itemTitle: item.title,
        itemCategory: item.category,
        itemCity: item.city,
        itemCondition: item.condition,
        itemPrice: pricePerDay,
        itemOwnerId: item.ownerId,
        ownerName: item.ownerName || "QuickRent Partner",
        startDate: form.startDate,
        endDate: form.endDate,
        days,
        totalPrice: rentTotal,
        deliveryFee,
        platformFee,
        deposit,
        grandTotal,
        message: form.message.trim(),
        renterName: form.name.trim(),
        renterEmail: form.email.trim(),
        renterPhone: form.phone,
        deliveryMethod: form.deliveryMethod,
        deliverySlot:
          form.deliveryMethod === "delivery" ? form.deliverySlot : "Coordinate with owner",
        deliveryAddress:
          form.deliveryMethod === "delivery"
            ? {
                line: form.addressLine.trim(),
                landmark: form.landmark.trim(),
                city: form.city.trim(),
                state: form.state.trim(),
                pincode: form.pincode.trim(),
              }
            : null,
        paymentId,
        orderId: paymentOrderId,
        paymentMethod,
        paymentStatus: "paid",
      });

      if (receipt) {
        onSuccess(receipt);
      }
    } catch (err) {
      setPaymentError(err?.message || "Payment could not be completed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const coverImg = item.images?.[0] || item.image || null;

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 pb-16">
        <button
          type="button"
          onClick={onClose}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors bg-transparent border-0 p-0"
        >
          <ArrowLeft size={17} strokeWidth={1.75} />
          <span>Back to item</span>
        </button>

        <div className="mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111827]">
            Complete your booking
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Review rental dates, delivery address, and pricing before payment.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 rounded-lg border border-[#E5E7EB] bg-white p-4">
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {STEPS.map((s) => {
              const done = step > s.id;
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  disabled={s.id > step}
                  className={`flex items-center gap-2.5 text-left rounded-md px-2 py-1.5 transition-colors ${
                    s.id < step ? "cursor-pointer hover:bg-gray-50" : "cursor-default"
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold border ${
                      done
                        ? "bg-green-600 text-white border-green-600"
                        : active
                          ? "bg-[#09090B] text-white border-[#09090B]"
                          : "bg-gray-100 text-gray-500 border-gray-200"
                    }`}
                  >
                    {done ? <Check size={14} strokeWidth={2.5} /> : s.id}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-medium truncate ${
                      active
                        ? "text-[#111827] font-semibold"
                        : done
                          ? "text-green-700"
                          : "text-gray-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-8 items-start">
          {/* Left: Step Form */}
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8">
            {Object.keys(errors).length > 0 && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                <span>Please fix the highlighted fields to continue.</span>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-heading text-lg font-semibold text-[#111827] pb-3 border-b border-gray-100">
                  1. Rental dates &amp; contact details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="qr-label" htmlFor="bk-start">
                      Start Date *
                    </label>
                    <input
                      id="bk-start"
                      type="date"
                      min={today}
                      className="qr-input"
                      value={form.startDate}
                      onChange={(e) => update("startDate", e.target.value)}
                    />
                    {errors.startDate && (
                      <p className="mt-1 text-xs text-red-600">{errors.startDate}</p>
                    )}
                  </div>
                  <div>
                    <label className="qr-label" htmlFor="bk-end">
                      End Date *
                    </label>
                    <input
                      id="bk-end"
                      type="date"
                      min={form.startDate || today}
                      className="qr-input"
                      value={form.endDate}
                      onChange={(e) => update("endDate", e.target.value)}
                    />
                    {errors.endDate && (
                      <p className="mt-1 text-xs text-red-600">{errors.endDate}</p>
                    )}
                  </div>
                </div>

                {days > 0 && (
                  <div className="flex items-center justify-between rounded-md border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-800">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <Calendar size={15} />
                      Rental duration: {days} day{days > 1 ? "s" : ""}
                    </span>
                    <strong className="tabular-nums">Rent: ₹{rentTotal}</strong>
                  </div>
                )}

                <div>
                  <label className="qr-label" htmlFor="bk-name">
                    Full Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    className="qr-input"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="qr-label" htmlFor="bk-phone">
                      Phone Number *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      inputMode="numeric"
                      className="qr-input"
                      placeholder="10-digit mobile number"
                      value={form.phone}
                      onChange={(e) =>
                        update("phone", e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label className="qr-label" htmlFor="bk-email">
                      Email Address *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      className="qr-input"
                      placeholder="you@gmail.com"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="qr-label" htmlFor="bk-msg">
                    Notes for owner (optional)
                  </label>
                  <textarea
                    id="bk-msg"
                    rows={3}
                    className="qr-textarea"
                    placeholder="Any special requirements, accessories needed, or preferred time"
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-heading text-lg font-semibold text-[#111827] pb-3 border-b border-gray-100">
                  2. Delivery method &amp; address
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => update("deliveryMethod", "delivery")}
                    className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-colors ${
                      form.deliveryMethod === "delivery"
                        ? "border-[#09090B] bg-[#F4F4F5]"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <Truck
                      size={20}
                      className={
                        form.deliveryMethod === "delivery"
                          ? "text-[#09090B] shrink-0 mt-0.5"
                          : "text-gray-400 shrink-0 mt-0.5"
                      }
                    />
                    <div>
                      <span className="block font-heading text-sm font-semibold text-[#111827]">
                        Home Delivery (₹{DELIVERY_FEE})
                      </span>
                      <span className="block text-xs text-[#4B5563] mt-0.5">
                        Delivered directly to your doorstep in your chosen slot
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => update("deliveryMethod", "pickup")}
                    className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-colors ${
                      form.deliveryMethod === "pickup"
                        ? "border-[#09090B] bg-[#F4F4F5]"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <Store
                      size={20}
                      className={
                        form.deliveryMethod === "pickup"
                          ? "text-[#09090B] shrink-0 mt-0.5"
                          : "text-gray-400 shrink-0 mt-0.5"
                      }
                    />
                    <div>
                      <span className="block font-heading text-sm font-semibold text-[#111827]">
                        Self Pickup (Free)
                      </span>
                      <span className="block text-xs text-[#4B5563] mt-0.5">
                        Pick up directly from owner in {item.city}
                      </span>
                    </div>
                  </button>
                </div>

                {form.deliveryMethod === "delivery" ? (
                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="qr-label" htmlFor="bk-addr">
                        Flat / House No., Building, Street Address *
                      </label>
                      <input
                        id="bk-addr"
                        type="text"
                        className="qr-input"
                        placeholder="e.g. Flat 402, Sunshine Residency, FC Road"
                        value={form.addressLine}
                        onChange={(e) => update("addressLine", e.target.value)}
                      />
                      {errors.addressLine && (
                        <p className="mt-1 text-xs text-red-600">{errors.addressLine}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="qr-label" htmlFor="bk-landmark">
                          Landmark (optional)
                        </label>
                        <input
                          id="bk-landmark"
                          type="text"
                          className="qr-input"
                          placeholder="Near metro station or park"
                          value={form.landmark}
                          onChange={(e) => update("landmark", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="qr-label" htmlFor="bk-pincode">
                          PIN Code *
                        </label>
                        <input
                          id="bk-pincode"
                          type="text"
                          inputMode="numeric"
                          className="qr-input"
                          placeholder="6-digit PIN code"
                          value={form.pincode}
                          onChange={(e) =>
                            update("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))
                          }
                        />
                        {errors.pincode && (
                          <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="qr-label" htmlFor="bk-city">
                          City *
                        </label>
                        <input
                          id="bk-city"
                          type="text"
                          className="qr-input"
                          placeholder="Pune"
                          value={form.city}
                          onChange={(e) => update("city", e.target.value)}
                        />
                        {errors.city && (
                          <p className="mt-1 text-xs text-red-600">{errors.city}</p>
                        )}
                      </div>
                      <div>
                        <label className="qr-label" htmlFor="bk-state">
                          State *
                        </label>
                        <input
                          id="bk-state"
                          type="text"
                          className="qr-input"
                          placeholder="Maharashtra"
                          value={form.state}
                          onChange={(e) => update("state", e.target.value)}
                        />
                        {errors.state && (
                          <p className="mt-1 text-xs text-red-600">{errors.state}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="qr-label" htmlFor="bk-slot">
                        Preferred Delivery Time Slot
                      </label>
                      <select
                        id="bk-slot"
                        className="qr-select"
                        value={form.deliverySlot}
                        onChange={(e) => update("deliverySlot", e.target.value)}
                      >
                        {DELIVERY_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-gray-200 bg-[#F8FAFC] p-4 text-sm text-[#4B5563]">
                    <p className="font-medium text-[#111827] flex items-center gap-2">
                      <MapPin size={16} className="text-[#09090B]" />
                      Pickup Location: {item.city}
                    </p>
                    <p className="mt-1.5 leading-relaxed">
                      Exact pickup address and owner phone number will be shown on
                      your Invoice and Receipt immediately after booking confirmation.
                    </p>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-heading text-lg font-semibold text-[#111827] pb-3 border-b border-gray-100">
                  3. Review &amp; payment
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-gray-200 bg-[#F8FAFC] p-4 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                      Rental Period
                    </p>
                    <p className="font-medium text-[#111827] tabular-nums">
                      {new Date(form.startDate).toLocaleDateString("en-IN")} to{" "}
                      {new Date(form.endDate).toLocaleDateString("en-IN")}
                    </p>
                    <p className="text-xs text-[#4B5563] mt-1">
                      {days} day{days > 1 ? "s" : ""} · {form.name} ({form.phone})
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-[#F8FAFC] p-4 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                      {form.deliveryMethod === "delivery"
                        ? "Delivery Address"
                        : "Pickup Method"}
                    </p>
                    {form.deliveryMethod === "delivery" ? (
                      <>
                        <p className="font-medium text-[#111827]">
                          {form.addressLine}
                        </p>
                        <p className="text-xs text-[#4B5563] mt-0.5">
                          {form.landmark ? `${form.landmark}, ` : ""}
                          {form.city}, {form.state} - {form.pincode}
                        </p>
                        <p className="text-xs text-[#6B7280] mt-1">
                          Slot: {form.deliverySlot}
                        </p>
                      </>
                    ) : (
                      <p className="font-medium text-[#111827]">
                        Self pickup in {item.city} (Free)
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-[#E4E4E7] bg-[#F8FAFC] p-4">
                  <div className="flex items-start gap-3">
                    <CreditCard size={20} className="text-[#09090B] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-heading font-semibold text-[#111827]">
                        {isRazorpayConfigured
                          ? "Razorpay Checkout (Test Mode)"
                          : "Razorpay Checkout (Preview Mode)"}
                      </p>
                      <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                        {isRazorpayConfigured ? (
                          <>
                            Use test UPI <strong>success@razorpay</strong> or any
                            test card. No real money is charged in Test Mode.
                          </>
                        ) : (
                          <>
                            Add <code>VITE_RAZORPAY_KEY_ID</code> to{" "}
                            <code>.env</code> and restart the dev server to
                            launch the live Razorpay Test popup.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Required, unchecked-by-default policy consent */}
                <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
                  <p className="text-xs text-[#4B5563] leading-relaxed mb-3">
                    24+ hrs cancellation = 100% refund. 2-hour return grace period; late returns are billed at 1x daily rate/day. Security deposit auto-releases 48 hours after clean return.
                  </p>
                  <label
                    htmlFor="bk-policy-consent"
                    className="flex items-start gap-2.5 text-sm text-[#111827] cursor-pointer select-none"
                  >
                    <input
                      id="bk-policy-consent"
                      type="checkbox"
                      checked={agreedToPolicy}
                      aria-invalid={Boolean(errors.agreedToPolicy)}
                      onChange={(e) => {
                        setAgreedToPolicy(e.target.checked);
                        if (errors.agreedToPolicy) {
                          setErrors((prev) => ({ ...prev, agreedToPolicy: "" }));
                        }
                      }}
                      className="mt-1 h-4 w-4 rounded accent-[#09090B] cursor-pointer shrink-0"
                    />
                    <span>
                      I agree to the{" "}
                      <a
                        href="/refund-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#09090B] underline hover:text-[#4B5563]"
                      >
                        Return, Late Fee &amp; Refund Policy
                      </a>
                    </span>
                  </label>
                  {errors.agreedToPolicy && (
                    <p className="mt-2 text-xs text-[#B91C1C]" role="alert">
                      {errors.agreedToPolicy}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="px-5 py-2.5 text-sm font-medium text-[#111827] bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-sm font-medium text-[#4B5563] bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
                >
                  {step === 1 ? "Continue to Delivery" : "Review Order"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={paying}
                  onClick={handlePayNow}
                  className="inline-flex items-center gap-2 px-7 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors tabular-nums"
                >
                  {paying && <Loader2 size={16} className="animate-spin" />}
                  <span>
                    {paying ? "Opening Razorpay..." : `Pay Now ₹${grandTotal}`}
                  </span>
                </button>
              )}
            </div>

            {paymentError && step === 3 && (
              <div className="mt-4 qr-alert-error flex items-start gap-2" role="alert">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{paymentError}</span>
              </div>
            )}
          </div>

          {/* Right: Sticky Order Summary */}
          <aside className="lg:sticky lg:top-20 rounded-lg border border-[#E5E7EB] bg-white p-6 space-y-5">
            <h2 className="font-heading text-base font-semibold text-[#111827]">
              Order Summary
            </h2>

            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="h-14 w-14 rounded-md overflow-hidden border border-gray-200 bg-[#F3F4F6] flex items-center justify-center shrink-0">
                {coverImg && !imgFailed ? (
                  <img
                    src={coverImg}
                    alt={item.title}
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package size={22} className="text-gray-400" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-heading text-sm font-semibold text-[#111827] truncate">
                  {item.title}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {item.city} · {item.condition}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#4B5563]">
                <span>
                  Rental ({days || 0} day{days === 1 ? "" : "s"} × ₹{pricePerDay})
                </span>
                <span className="font-medium text-[#111827] tabular-nums">
                  ₹{rentTotal}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Delivery charge</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Platform fee (2%)</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  ₹{platformFee}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>Refundable deposit</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  ₹{deposit}
                </span>
              </div>

              <div className="pt-3 mt-2 border-t border-gray-200 flex justify-between items-baseline">
                <span className="font-heading text-base font-semibold text-[#111827]">
                  Total Payable
                </span>
                <span className="font-heading text-lg font-bold text-[#09090B] tabular-nums">
                  ₹{grandTotal}
                </span>
              </div>
            </div>

            <div className="rounded-md bg-[#F8FAFC] border border-gray-200 p-3 text-xs text-[#4B5563] flex items-start gap-2">
              <ShieldCheck size={15} className="text-[#09090B] shrink-0 mt-0.5" />
              <span>
                Your ₹{deposit} security deposit is fully refundable after item
                return and inspection.
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
