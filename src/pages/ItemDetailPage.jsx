import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Package,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Truck,
  Store,
} from "lucide-react";
import { useParams } from "react-router-dom";
import { useApp, useAuth } from "../context/AuthContext";
import BookingForm from "../components/BookingForm";
import { generateReceiptPDF } from "../utils/generateReceipt";

export default function ItemDetailPage({ item: itemProp, navigate, openAuth }) {
  const { id } = useParams();
  const { items, wishlist, toggleWishlist } = useApp();
  const { user } = useAuth();
  const [activeImg, setActiveImg] = useState(0);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [imgError, setImgError] = useState(false);

  const item =
    itemProp || items.find((it) => String(it.id) === String(id)) || null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [item?.id, showBooking]);

  if (!item) {
    return (
      <div className="min-h-[70vh] w-full bg-[#F8FAFC] flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-8 text-center">
          <Package size={32} strokeWidth={1.4} className="mx-auto text-gray-400 mb-3" />
          <h1 className="font-heading text-xl font-semibold text-[#09090B]">
            Listing not found
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            This item may have been deleted or the link may be incorrect.
          </p>
          <button
            type="button"
            onClick={() => navigate("rent")}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  const photos =
    item.images && item.images.length > 0
      ? item.images
      : item.image
        ? [item.image]
        : [];

  const isWished = wishlist.includes(item.id);
  const isOwner = Boolean(user && user.id === item.ownerId);
  const canBook = item.isAvailable && !isOwner;

  const handleBookNow = () => {
    if (!user) {
      openAuth("login");
      return;
    }
    setShowBooking(true);
  };

  if (showBooking) {
    return (
      <BookingForm
        item={item}
        onClose={() => setShowBooking(false)}
        onSuccess={(receipt) => {
          setShowBooking(false);
          setBookingSuccess(receipt);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 pb-16">
        <button
          type="button"
          onClick={() => navigate("rent")}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors bg-transparent border-0 p-0"
        >
          <ArrowLeft size={17} strokeWidth={1.75} />
          <span>Back</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
          <div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] flex items-center justify-center">
              {photos.length > 0 && !imgError ? (
                <img
                  src={photos[activeImg]}
                  alt={item.title}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Package size={56} strokeWidth={1.3} className="text-gray-400" />
              )}
              <span
                className={`absolute top-4 left-4 px-3 py-1 text-xs font-semibold rounded-md border ${
                  item.isAvailable
                    ? "bg-white/95 text-green-700 border-green-200"
                    : "bg-white/95 text-red-700 border-red-200"
                }`}
              >
                {item.isAvailable
                  ? "Available now"
                  : `Booked till ${new Date(item.rentedTill).toLocaleDateString("en-IN")}`}
              </span>

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => {
                      setImgError(false);
                      setActiveImg((i) => (i - 1 + photos.length) % photos.length);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-[#09090B]/70 text-white backdrop-blur-xs hover:bg-[#09090B] transition-colors"
                  >
                    <ChevronLeft size={20} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => {
                      setImgError(false);
                      setActiveImg((i) => (i + 1) % photos.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-[#09090B]/70 text-white backdrop-blur-xs hover:bg-[#09090B] transition-colors"
                  >
                    <ChevronRight size={20} strokeWidth={2} />
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-md bg-[#09090B]/75 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur-xs">
                    {activeImg + 1} / {photos.length}
                  </span>
                </>
              )}
            </div>

            {photos.length > 1 && (
              <div className="mt-3 flex gap-2.5 flex-wrap">
                {photos.map((src, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => {
                      setImgError(false);
                      setActiveImg(i);
                    }}
                    className={`h-16 w-20 overflow-hidden rounded-md border-2 bg-white transition-colors ${
                      activeImg === i
                        ? "border-[#09090B]"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${item.title} view ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
              <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-md bg-[#F4F4F5] text-[#09090B] border border-[#E4E4E7]">
                {item.category}
              </span>
              <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-semibold text-[#111827] leading-tight">
                {item.title}
              </h1>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#4B5563]">
                <MapPin size={15} strokeWidth={1.75} className="text-gray-400" />
                {item.city} · {item.condition} condition
              </p>

              <p className="mt-5 pt-5 border-t border-gray-100 text-sm text-[#4B5563] leading-relaxed">
                {item.description || "No description provided."}
              </p>
            </div>

            <div className="rounded-lg border border-[#E5E7EB] bg-white p-5 flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] text-[#09090B] flex items-center justify-center font-heading font-bold text-base shrink-0">
                {item.ownerName?.[0]?.toUpperCase() || "Q"}
              </div>
              <div>
                <p className="font-heading text-sm font-semibold text-[#111827]">
                  {item.ownerName || "QuickRent Member"}
                </p>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Contact details shared after booking confirmation
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
              <div className="flex items-end justify-between gap-4 pb-5 border-b border-gray-100">
                <div>
                  <span className="font-heading text-3xl font-bold text-[#111827] tabular-nums">
                    ₹{item.price}
                  </span>
                  <span className="text-sm text-[#4B5563]"> / day</span>
                </div>
                <div className="text-right">
                  <p className="font-heading text-base font-semibold text-[#111827] tabular-nums">
                    ₹{item.deposit}
                  </p>
                  <p className="text-xs text-[#6B7280]">refundable deposit</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-[#4B5563]">
                <p className="flex items-center gap-2">
                  <Truck size={14} strokeWidth={1.75} className="text-[#09090B]" />
                  <span>Home delivery or self pickup available at checkout</span>
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck size={14} strokeWidth={1.75} className="text-[#09090B]" />
                  <span>Deposit refunded after return inspection</span>
                </p>
              </div>

              <div className="mt-6 flex gap-2.5">
                <button
                  type="button"
                  aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
                  onClick={() => {
                    if (!user) {
                      openAuth("login");
                      return;
                    }
                    toggleWishlist(item.id);
                  }}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-md border transition-colors shrink-0 ${
                    isWished
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-gray-300 bg-white text-gray-600 hover:border-gray-400 hover:text-gray-900"
                  }`}
                >
                  <Heart
                    size={18}
                    strokeWidth={1.75}
                    fill={isWished ? "currentColor" : "none"}
                  />
                </button>
                <button
                  type="button"
                  disabled={!canBook}
                  onClick={handleBookNow}
                  className="flex-1 h-11 rounded-md bg-[#09090B] text-white text-sm font-semibold hover:bg-[#27272A] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isOwner
                    ? "This is your listing"
                    : item.isAvailable
                      ? "Book Now"
                      : "Currently Unavailable"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {bookingSuccess && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-lg border border-gray-200 bg-white shadow-xl overflow-hidden"
          >
            <div className="bg-[#09090B] text-white px-6 py-6 text-center">
              <CheckCircle2 size={36} className="mx-auto text-green-400 mb-2" />
              <h2 className="font-heading text-xl font-semibold text-white">
                Booking Confirmed
              </h2>
              <p className="mt-1 text-xs text-gray-300 tabular-nums">
                Invoice: {bookingSuccess.invoiceNumber} · Order ID:{" "}
                {bookingSuccess.receiptId}
              </p>
            </div>

            <div className="p-6">
              <div className="divide-y divide-gray-100 text-sm">
                <div className="flex justify-between py-2">
                  <span className="text-[#6B7280]">Item</span>
                  <strong className="text-[#111827] text-right">
                    {bookingSuccess.itemTitle}
                  </strong>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-[#6B7280]">Rental Dates</span>
                  <strong className="text-[#111827] tabular-nums">
                    {new Date(bookingSuccess.startDate).toLocaleDateString("en-IN")} to{" "}
                    {new Date(bookingSuccess.endDate).toLocaleDateString("en-IN")}
                  </strong>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-[#6B7280]">Fulfillment</span>
                  <strong className="inline-flex items-center gap-1.5 text-[#111827]">
                    {bookingSuccess.deliveryMethod === "delivery" ? (
                      <>
                        <Truck size={14} className="text-[#09090B]" />
                        Home Delivery
                      </>
                    ) : (
                      <>
                        <Store size={14} className="text-[#09090B]" />
                        Self Pickup
                      </>
                    )}
                  </strong>
                </div>
                <div className="flex justify-between py-2.5 font-heading text-base font-semibold">
                  <span className="text-[#111827]">Total Paid</span>
                  <span className="text-[#09090B] tabular-nums">
                    ₹{bookingSuccess.grandTotal}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => generateReceiptPDF(bookingSuccess)}
                  className="w-full h-11 rounded-md bg-[#09090B] text-white text-sm font-semibold hover:bg-gray-800 inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <FileText size={16} strokeWidth={1.75} />
                  Download Invoice &amp; Receipt (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(null);
                    navigate("profile");
                  }}
                  className="w-full h-11 rounded-md bg-[#09090B] text-white text-sm font-semibold hover:bg-[#27272A] transition-colors"
                >
                  View My Rentals
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSuccess(null);
                    navigate("rent");
                  }}
                  className="w-full h-10 rounded-md border border-gray-300 bg-white text-[#111827] text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
