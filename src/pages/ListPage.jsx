import { useState, useRef } from "react";
import { Plus, X, ArrowLeft, ArrowRight, CheckCircle2, Lock, Package, Loader2 } from "lucide-react";
import { useApp, useAuth } from "../context/AuthContext";
import { compressImageFile, compressImageToBlob } from "../utils/compressImage";
import { isSupabaseConfigured } from "../lib/supabase";

const CATS = [
  "Electronics",
  "Vehicles",
  "Party & Events",
  "Sports & Outdoor",
  "Tools & Equipment",
  "Furniture & Appliances",
];

const CONDITIONS = ["Brand New", "Excellent", "Good", "Fair"];
const MAX_IMAGES = 4;

export default function ListPage({ navigate, openAuth }) {
  const { addItem } = useApp();
  const { user } = useAuth();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    category: "Electronics",
    description: "",
    price: "",
    deposit: "",
    city: user?.city || "",
    condition: "Good",
    availableFrom: "",
  });
  const [images, setImages] = useState([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const update = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files || []);
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0 || files.length === 0) return;

    if (fileRef.current) fileRef.current.value = "";
    setErrors((prev) => ({ ...prev, images: "" }));
    setCompressing(true);

    const nextImages = [];
    const failedMessages = [];

    for (const file of files.slice(0, remaining)) {
      try {
        if (isSupabaseConfigured) {
          const { blob, contentType, ext } = await compressImageToBlob(file);
          nextImages.push({
            blob,
            contentType,
            ext,
            previewUrl: URL.createObjectURL(blob),
          });
        } else {
          const compressed = await compressImageFile(file);
          nextImages.push(compressed);
        }
      } catch (err) {
        failedMessages.push(err?.message || `${file.name}: Could not process image.`);
      }
    }

    if (nextImages.length > 0) {
      setImages((prev) => [...prev, ...nextImages].slice(0, MAX_IMAGES));
    }
    if (failedMessages.length > 0) {
      setErrors((prev) => ({ ...prev, images: failedMessages[0] }));
    }
    setCompressing(false);
  };

  const removeImage = (idx) => {
    setImages((prev) => {
      const target = prev[idx];
      if (target && typeof target === "object" && target.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const moveImage = (from, to) => {
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-8 text-center shadow-xs">
          <Lock size={28} strokeWidth={1.5} className="mx-auto text-[#09090B] mb-3" />
          <h1 className="font-heading text-xl font-semibold text-[#09090B]">
            Login required
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Sign up or log in with a lister account to publish items on QuickRent.
          </p>
          <button
            type="button"
            onClick={() => openAuth("signup")}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
          >
            Create Account
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== "lister") {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-8 text-center shadow-xs">
          <Package size={28} strokeWidth={1.5} className="mx-auto text-[#09090B] mb-3" />
          <h1 className="font-heading text-xl font-semibold text-[#09090B]">
            Lister account required
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Your account is currently set to Renter. Switch to Lister mode from
            your dashboard to publish items.
          </p>
          <button
            type="button"
            onClick={() => navigate("profile")}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Item title is required.";
    if (!form.description.trim()) e.description = "Description is required.";
    if (!form.price || Number(form.price) <= 0) e.price = "Enter a valid daily rate.";
    if (form.deposit === "" || Number(form.deposit) < 0) {
      e.deposit = "Enter a valid deposit amount.";
    }
    if (!form.city.trim()) e.city = "City is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await addItem({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        deposit: Number(form.deposit),
        city: form.city.trim(),
        condition: form.condition,
        availableFrom: form.availableFrom || null,
        images,
        image:
          typeof images[0] === "string"
            ? images[0]
            : images[0]?.previewUrl || null,
      });

      images.forEach((img) => {
        if (img && typeof img === "object" && img.previewUrl) {
          URL.revokeObjectURL(img.previewUrl);
        }
      });

      setSuccess(true);
      setForm({
        title: "",
        category: "Electronics",
        description: "",
        price: "",
        deposit: "",
        city: user?.city || "",
        condition: "Good",
        availableFrom: "",
      });
      setImages([]);
    } catch (err) {
      setSubmitError(err?.message || "Could not publish listing. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={40} strokeWidth={1.5} className="mx-auto text-[#15803D] mb-3" />
          <h1 className="font-heading text-2xl font-semibold text-[#09090B]">
            Item listed
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Your listing is now live in the marketplace.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate("rent")}
              className="w-full px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
            >
              Browse Marketplace
            </button>
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="w-full px-5 py-2.5 text-sm font-medium text-[#09090B] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6] transition-colors"
            >
              List Another Item
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
            List an Item
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            Add clear photos, honest condition details, and transparent daily pricing.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-4">
            <h2 className="font-heading text-base font-semibold text-[#09090B] pb-2 border-b border-gray-100">
              Item details
            </h2>

            <div>
              <label className="qr-label" htmlFor="lp-title">
                Item Title *
              </label>
              <input
                id="lp-title"
                className="qr-input"
                placeholder="e.g. Sony A7 III Camera with 28-70mm Lens"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
              {errors.title && <p className="mt-1 text-xs text-[#B91C1C]">{errors.title}</p>}
            </div>

            <div>
              <label className="qr-label" htmlFor="lp-cat">
                Category *
              </label>
              <select
                id="lp-cat"
                className="qr-select"
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
              >
                {CATS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="qr-label">Condition *</span>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => update("condition", c)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors ${
                      form.condition === c
                        ? "bg-[#09090B] text-white border-[#09090B]"
                        : "bg-white text-[#4B5563] border-[#D1D5DB] hover:border-[#09090B]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="qr-label" htmlFor="lp-desc">
                Description *
              </label>
              <textarea
                id="lp-desc"
                rows={4}
                className="qr-textarea"
                placeholder="Describe accessories included, usage notes, and pickup instructions."
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-[#B91C1C]">{errors.description}</p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-heading text-base font-semibold text-[#09090B] pb-2 border-b border-gray-100">
              Photos (up to 4)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((src, i) => {
                const imgSrc = typeof src === "string" ? src : src?.previewUrl;
                return (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-md border border-[#09090B] bg-[#F8FAFC]"
                >
                  <img
                    src={imgSrc}
                    alt={`Listing preview ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#09090B]/80 text-white hover:bg-[#09090B]"
                  >
                    <X size={13} />
                  </button>
                  <div className="absolute bottom-1.5 left-1.5 flex gap-1">
                    {i > 0 && (
                      <button
                        type="button"
                        aria-label="Move image left"
                        onClick={() => moveImage(i, i - 1)}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#09090B]/80 text-white"
                      >
                        <ArrowLeft size={12} />
                      </button>
                    )}
                    {i < images.length - 1 && (
                      <button
                        type="button"
                        aria-label="Move image right"
                        onClick={() => moveImage(i, i + 1)}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#09090B]/80 text-white"
                      >
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </div>
                );
              })}

              {images.length < MAX_IMAGES && (
                <button
                  type="button"
                  disabled={compressing}
                  onClick={() => fileRef.current?.click()}
                  className="aspect-square rounded-md border border-dashed border-[#D1D5DB] bg-[#F8FAFC] flex flex-col items-center justify-center gap-1.5 text-xs font-medium text-[#4B5563] hover:border-[#09090B] hover:text-[#09090B] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {compressing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Optimizing...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      <span>Add photo</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleImageChange}
            />
            {errors.images && <p className="text-xs text-[#B91C1C]">{errors.images}</p>}
            <p className="text-xs text-[#6B7280]">
              First photo is used as the cover image. JPG, PNG, or WebP up to 8 MB, automatically compressed for fast loading.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-heading text-base font-semibold text-[#09090B] pb-2 border-b border-gray-100">
              Pricing &amp; location
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="qr-label" htmlFor="lp-price">
                  Rent per day (₹) *
                </label>
                <input
                  id="lp-price"
                  className="qr-input tabular-nums"
                  inputMode="numeric"
                  placeholder="500"
                  value={form.price}
                  onChange={(e) =>
                    update("price", e.target.value.replace(/\D/g, ""))
                  }
                />
                {errors.price && <p className="mt-1 text-xs text-[#B91C1C]">{errors.price}</p>}
              </div>
              <div>
                <label className="qr-label" htmlFor="lp-deposit">
                  Refundable Deposit (₹) *
                </label>
                <input
                  id="lp-deposit"
                  className="qr-input tabular-nums"
                  inputMode="numeric"
                  placeholder="2000"
                  value={form.deposit}
                  onChange={(e) =>
                    update("deposit", e.target.value.replace(/\D/g, ""))
                  }
                />
                {errors.deposit && <p className="mt-1 text-xs text-[#B91C1C]">{errors.deposit}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="qr-label" htmlFor="lp-city">
                  City *
                </label>
                <input
                  id="lp-city"
                  className="qr-input"
                  placeholder="Pune"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                />
                {errors.city && <p className="mt-1 text-xs text-[#B91C1C]">{errors.city}</p>}
              </div>
              <div>
                <label className="qr-label" htmlFor="lp-avail">
                  Available From
                </label>
                <input
                  id="lp-avail"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  className="qr-input"
                  value={form.availableFrom}
                  onChange={(e) => update("availableFrom", e.target.value)}
                />
              </div>
            </div>
          </div>

          {submitError && (
            <div className="qr-alert-error" role="alert">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={compressing || submitting}
            className="w-full h-11 rounded-md bg-[#09090B] text-white text-sm font-semibold hover:bg-[#27272A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {compressing
              ? "Processing photos..."
              : submitting
                ? "Publishing..."
                : "Publish Listing"}
          </button>
        </form>
      </div>
    </div>
  );
}
