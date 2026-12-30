import { useState, useMemo } from "react";
import {
  Package,
  FileText,
  Trash2,
  Lock,
  Pencil,
  CheckCircle2,
  XCircle,
  X,
  TrendingUp,
} from "lucide-react";
import { useAuth, useApp } from "../context/AuthContext";
import { generateReceiptPDF } from "../utils/generateReceipt";

const EDIT_CONDITIONS = ["Brand New", "Excellent", "Good", "Fair"];

function getRentalAmount(r) {
  return (
    Number(r.grandTotal) ||
    Number(r.totalPrice || 0) +
      Number(r.deliveryFee || 0) +
      Number(r.deposit || 0) +
      Number(r.platformFee || 0)
  );
}

function getStatusColor(status) {
  const s = String(status || "").toLowerCase();
  if (s === "cancelled") return "text-red-400";
  if (s === "completed") return "text-[#4ADE80]";
  if (s === "pending") return "text-[#FACC15]";
  return "text-white";
}

function KpiCard({ label, value, sub }) {
  return (
    <div className="p-5 sm:p-6">
      <p className="text-xs font-medium text-[#A1A1AA]">{label}</p>
      <p className="mt-2 font-heading text-2xl sm:text-3xl font-semibold text-white tabular-nums">
        {value}
      </p>
      <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#71717A] tabular-nums">
        <TrendingUp size={12} className="text-[#A1A1AA]" />
        {sub}
      </p>
    </div>
  );
}

function DailyActivityChart({ rentals, rangeDays, isLister }) {
  const chartData = useMemo(() => {
    const count = rangeDays === "all" ? 7 : Math.min(Number(rangeDays), 14);
    const days = [];
    const now = new Date();
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
      days.push({ key, label, amount: 0 });
    }

    rentals.forEach((r) => {
      const dt = new Date(r.createdAt || r.startDate);
      if (Number.isNaN(dt.getTime())) return;
      const key = dt.toISOString().split("T")[0];
      const bucket = days.find((d) => d.key === key);
      if (bucket) {
        bucket.amount += isLister
          ? Number(r.totalPrice || 0)
          : getRentalAmount(r);
      }
    });

    return days;
  }, [rentals, rangeDays, isLister]);

  const maxVal = Math.max(...chartData.map((d) => d.amount), 100);
  const totalPeriod = chartData.reduce((s, d) => s + d.amount, 0);

  return (
    <div className="rounded-xl border border-white/10 bg-[#111114] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <h2 className="font-heading text-sm font-semibold text-white">
            {isLister ? "Daily earnings" : "Daily spend"}
          </h2>
          <p className="text-xs text-[#71717A] mt-0.5">
            Based on recorded bookings in your account
          </p>
        </div>
        <span className="font-heading text-sm font-semibold text-white tabular-nums">
          ₹{totalPeriod.toLocaleString("en-IN")}
        </span>
      </div>

      <div className="grid grid-flow-col auto-cols-fr gap-2 sm:gap-4 items-end h-44 pt-4 border-b border-white/10 pb-2">
        {chartData.map((d) => {
          const pct = d.amount > 0 ? Math.max((d.amount / maxVal) * 100, 8) : 2;
          return (
            <div
              key={d.key}
              className="group flex flex-col items-center justify-end h-full"
            >
              <span className="mb-1.5 text-[10px] text-[#A1A1AA] tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                ₹{d.amount}
              </span>
              <div
                title={`${d.label}: ₹${d.amount}`}
                style={{ height: `${pct}%` }}
                className={`w-full max-w-[38px] rounded-t-[4px] transition-all duration-300 ${
                  d.amount > 0
                    ? "bg-[#FACC15] group-hover:bg-[#FDE047]"
                    : "bg-white/10"
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="grid grid-flow-col auto-cols-fr gap-2 sm:gap-4 mt-2.5">
        {chartData.map((d) => (
          <span
            key={d.key}
            className="text-center text-[10px] text-[#71717A] truncate"
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function RentalCard({ rental, isRequest, onStatusChange }) {
  const grandTotal = getRentalAmount(rental);
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [damageMode, setDamageMode] = useState(false);
  const [damageNote, setDamageNote] = useState("");
  const [noteError, setNoteError] = useState("");

  const handleCleanReturn = () => {
    onStatusChange(rental.id, "completed", {
      returnedAt: new Date().toISOString(),
      depositStatus: "released",
      returnNotes: "Returned in good condition.",
    });
    setConfirmReturn(false);
    setDamageMode(false);
  };

  const handleReportDamage = () => {
    if (!damageNote.trim()) {
      setNoteError("Please describe the damage or missing accessory.");
      return;
    }
    onStatusChange(rental.id, "completed", {
      returnedAt: new Date().toISOString(),
      depositStatus: "held",
      returnNotes: damageNote.trim(),
    });
    setConfirmReturn(false);
    setDamageMode(false);
    setDamageNote("");
    setNoteError("");
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#111114] p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <h3 className="font-heading text-base font-semibold text-white">
          {rental.itemTitle}
        </h3>
        <p className="mt-1 text-sm text-[#A1A1AA] tabular-nums">
          {new Date(rental.startDate).toLocaleDateString("en-IN")} to{" "}
          {new Date(rental.endDate).toLocaleDateString("en-IN")} · {rental.days}{" "}
          day{rental.days > 1 ? "s" : ""}
        </p>
        {isRequest && rental.renterName && (
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Customer:{" "}
            <strong className="font-medium text-white">
              {rental.renterName}
            </strong>
            {rental.renterPhone ? ` · ${rental.renterPhone}` : ""}
          </p>
        )}
        <p className="mt-1 text-xs text-[#71717A] tabular-nums">
          Order ID: {rental.receiptId}
          {rental.invoiceNumber ? ` · Invoice: ${rental.invoiceNumber}` : ""}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span
            className={`px-2.5 py-0.5 text-xs font-medium rounded-md border border-white/12 bg-white/5 capitalize ${getStatusColor(
              rental.status,
            )}`}
          >
            {rental.status}
          </span>
          <span className="px-2.5 py-0.5 text-xs font-medium rounded-md border border-white/12 bg-white/5 text-[#D4D4D8]">
            {rental.paymentStatus || "Confirmed"}
          </span>
          {rental.status === "completed" && (
            <span
              className={`px-2.5 py-0.5 text-xs font-medium rounded-md border ${
                rental.depositStatus === "released"
                  ? "border-[#166534] bg-[#052E16] text-[#86EFAC]"
                  : "border-[#FACC15]/40 bg-[#FACC15]/10 text-[#FACC15]"
              }`}
            >
              Deposit:{" "}
              {rental.depositStatus === "released" ? "Released" : "On hold"}
            </span>
          )}
        </div>

        {rental.status === "completed" && rental.returnNotes && (
          <p className="mt-2 text-xs text-[#A1A1AA]">
            Return note: {rental.returnNotes}
          </p>
        )}

        {isRequest &&
          onStatusChange &&
          (rental.status === "pending" || rental.status === "active") && (
            <div className="mt-3 space-y-2.5">
              {!confirmReturn ? (
                <div className="flex flex-wrap gap-2">
                  {rental.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => onStatusChange(rental.id, "active")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FACC15] text-[#09090B] text-xs font-semibold hover:bg-[#FDE047] transition-colors"
                    >
                      <CheckCircle2 size={13} strokeWidth={2} />
                      Mark Active
                    </button>
                  )}
                  {rental.status === "active" && (
                    <button
                      type="button"
                      onClick={() => setConfirmReturn(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FACC15] text-[#09090B] text-xs font-semibold hover:bg-[#FDE047] transition-colors"
                    >
                      <CheckCircle2 size={13} strokeWidth={2} />
                      Mark Completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStatusChange(rental.id, "cancelled")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-500/30 bg-red-500/10 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <XCircle size={13} strokeWidth={1.75} />
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="rounded-lg border border-white/15 bg-[#09090B] p-3.5 space-y-3">
                  <p className="text-xs font-medium text-white">
                    Confirm item return condition:
                  </p>
                  {!damageMode ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCleanReturn}
                        className="px-3 py-1.5 rounded-md bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
                      >
                        Returned in good condition - Refund full deposit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDamageMode(true)}
                        className="px-3 py-1.5 rounded-md border border-[#FACC15]/40 bg-[#FACC15]/10 text-[#FACC15] text-xs font-semibold hover:bg-[#FACC15]/20 transition-colors"
                      >
                        Report damage / missing accessory
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReturn(false)}
                        className="px-3 py-1.5 rounded-md border border-white/12 text-xs text-[#A1A1AA] hover:text-white"
                      >
                        Back
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={damageNote}
                        onChange={(e) => {
                          setDamageNote(e.target.value);
                          if (noteError) setNoteError("");
                        }}
                        placeholder="Describe the damage or missing accessory (deposit will stay on hold for review)..."
                        className="w-full rounded-md border border-white/15 bg-[#111114] px-3 py-2 text-xs text-white outline-none focus:border-[#FACC15]"
                      />
                      {noteError && (
                        <p className="text-[11px] text-red-400">{noteError}</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleReportDamage}
                          className="px-3 py-1.5 rounded-md bg-[#FACC15] text-[#09090B] text-xs font-semibold hover:bg-[#FDE047]"
                        >
                          Hold Deposit &amp; Flag Return
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDamageMode(false);
                            setNoteError("");
                          }}
                          className="px-3 py-1.5 rounded-md border border-white/12 text-xs text-[#A1A1AA] hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
      </div>

      <div className="sm:text-right shrink-0">
        <p className="font-heading text-lg font-semibold text-white tabular-nums">
          ₹{grandTotal}
        </p>
        <p className="text-xs text-[#71717A] tabular-nums">
          incl. ₹{rental.deposit} deposit
        </p>
        <button
          type="button"
          onClick={() => generateReceiptPDF(rental)}
          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white text-[#09090B] text-xs font-semibold hover:bg-[#E4E4E7] transition-colors"
        >
          <FileText size={14} strokeWidth={1.75} />
          Invoice
        </button>
      </div>
    </div>
  );
}

function ItemRow({ item, showStatus, wished, onToggleWish, onEdit, onDelete }) {
  const [imgFailed, setImgFailed] = useState(false);
  const thumb = item.images?.[0] || item.image || null;

  return (
    <div className="rounded-xl border border-white/10 bg-[#111114] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="h-14 w-14 rounded-md overflow-hidden border border-white/10 bg-[#18181B] flex items-center justify-center shrink-0">
          {thumb && !imgFailed ? (
            <img
              src={thumb}
              alt={item.title}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package size={20} strokeWidth={1.5} className="text-[#71717A]" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-heading text-sm font-semibold text-white truncate">
            {item.title}
          </p>
          <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
            {item.city} · ₹{item.price}/day
          </p>
          {showStatus && (
            <div className="mt-1.5">
              <span
                className={`inline-flex px-2 py-0.5 text-[11px] font-medium rounded-md border ${
                  item.isAvailable
                    ? "border-[#166534] bg-[#052E16] text-[#86EFAC]"
                    : "border-red-500/30 bg-red-500/10 text-red-400"
                }`}
              >
                {item.isAvailable
                  ? "Available"
                  : `Booked till ${new Date(item.rentedTill).toLocaleDateString("en-IN")}`}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/15 bg-[#18181B] text-xs font-medium text-white hover:bg-[#27272A] transition-colors"
          >
            <Pencil size={13} strokeWidth={1.75} />
            Edit
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-500/30 bg-red-500/10 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 size={13} strokeWidth={1.75} />
            Delete
          </button>
        )}
        {wished && (
          <button
            type="button"
            onClick={() => onToggleWish(item.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/15 bg-[#18181B] text-xs font-medium text-white hover:bg-[#27272A]"
          >
            <Trash2 size={13} />
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="rounded-xl border border-dashed border-white/15 bg-[#111114] px-6 py-12 text-center">
      <h3 className="font-heading text-base font-semibold text-white">
        {title}
      </h3>
      <p className="mt-1 text-sm text-[#A1A1AA]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default function ProfilePage({ navigate }) {
  const { user, handleLogout, updateUserRole } = useAuth();
  const {
    items,
    rentals,
    wishlist,
    toggleWishlist,
    updateItem,
    deleteItem,
    updateRentalStatus,
  } = useApp();

  const [activeTab, setActiveTab] = useState("overview");
  const [range, setRange] = useState("7");
  const [topMetric, setTopMetric] = useState("revenue");
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    price: "",
    deposit: "",
    city: "",
    condition: "Good",
    description: "",
  });
  const [editError, setEditError] = useState("");
  const [deletingItem, setDeletingItem] = useState(null);

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#09090B] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111114] p-8 text-center">
          <Lock size={28} strokeWidth={1.5} className="mx-auto text-white mb-3" />
          <h1 className="font-heading text-xl font-semibold text-white">
            Please log in
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Sign in to view your rentals, listings, and account settings.
          </p>
        </div>
      </div>
    );
  }

  const isLister = user.role === "lister";
  const myListings = items.filter((it) => it.ownerId === user.id);
  const myRentals = rentals.filter((r) => r.renterId === user.id);
  const activeRentals = myRentals.filter((r) => r.status === "active");
  const myWishlistItems = items.filter((it) => wishlist.includes(it.id));
  const myItemIds = myListings.map((it) => it.id);
  const requestsReceived = rentals.filter((r) => myItemIds.includes(r.itemId));
  const rentedOut = myListings.filter((it) => !it.isAvailable);

  const relevantRentals = isLister ? requestsReceived : myRentals;
  const totalRevenueOrSpent = relevantRentals.reduce(
    (sum, r) => sum + (isLister ? Number(r.totalPrice || 0) : getRentalAmount(r)),
    0,
  );
  const avgOrder =
    relevantRentals.length > 0
      ? Math.round(totalRevenueOrSpent / relevantRentals.length)
      : 0;

  // Build Top Items breakdown for right card (real data only)
  const topMap = new Map();
  relevantRentals.forEach((r) => {
    const key = r.itemTitle || "Item";
    const cur = topMap.get(key) || { title: key, revenue: 0, count: 0 };
    cur.revenue += isLister ? Number(r.totalPrice || 0) : getRentalAmount(r);
    cur.count += 1;
    topMap.set(key, cur);
  });
  let topItems = Array.from(topMap.values())
    .sort((a, b) =>
      topMetric === "revenue" ? b.revenue - a.revenue : b.count - a.count,
    )
    .slice(0, 5);

  if (topItems.length === 0 && myListings.length > 0) {
    topItems = myListings.slice(0, 5).map((it) => ({
      title: it.title,
      revenue: Number(it.price || 0),
      count: Number(it.rentCount || 0),
    }));
  }
  const topMax = Math.max(
    ...topItems.map((it) => (topMetric === "revenue" ? it.revenue : it.count)),
    1,
  );

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      title: item.title || "",
      price: String(item.price ?? ""),
      deposit: String(item.deposit ?? ""),
      city: item.city || "",
      condition: item.condition || "Good",
      description: item.description || "",
    });
    setEditError("");
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem) return;
    if (!editForm.title.trim()) {
      setEditError("Item title is required.");
      return;
    }
    if (!editForm.price || Number(editForm.price) <= 0) {
      setEditError("Enter a valid daily rate.");
      return;
    }
    if (editForm.deposit === "" || Number(editForm.deposit) < 0) {
      setEditError("Enter a valid deposit amount.");
      return;
    }
    if (!editForm.city.trim()) {
      setEditError("City is required.");
      return;
    }

    updateItem(editingItem.id, {
      title: editForm.title.trim(),
      price: Number(editForm.price),
      deposit: Number(editForm.deposit),
      city: editForm.city.trim(),
      condition: editForm.condition,
      description: editForm.description.trim(),
    });
    setEditingItem(null);
  };

  const tabs = isLister
    ? [
        { id: "overview", label: "Overview" },
        { id: "listings", label: `My Listings (${myListings.length})` },
        { id: "rented-out", label: `Booked Out (${rentedOut.length})` },
        { id: "requests", label: `Requests (${requestsReceived.length})` },
        { id: "my-rentals", label: `My Rentals (${myRentals.length})` },
        { id: "settings", label: "Settings" },
      ]
    : [
        { id: "overview", label: "Overview" },
        { id: "active", label: `Active (${activeRentals.length})` },
        { id: "history", label: `History (${myRentals.length})` },
        { id: "wishlist", label: `Wishlist (${myWishlistItems.length})` },
        { id: "settings", label: "Settings" },
      ];

  return (
    <div className="min-h-screen w-full bg-[#09090B] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-16">
        {/* Top Dashboard Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-md bg-[#FACC15] text-[#09090B] flex items-center justify-center font-heading text-xl font-bold shrink-0">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-white">
                {user.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#A1A1AA] mt-0.5">
                {user.email} ·{" "}
                <span className="text-[#FACC15] font-medium capitalize">
                  {isLister ? "Lister" : "Renter"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeTab === "overview" && (
              <div className="inline-flex rounded-md border border-white/12 bg-[#111114] p-1">
                {[
                  { id: "7", label: "7 days" },
                  { id: "30", label: "30 days" },
                  { id: "all", label: "All" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRange(opt.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-[4px] transition-colors ${
                      range === opt.id
                        ? "bg-white/15 text-white"
                        : "text-[#A1A1AA] hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
            >
              Switch Role
            </button>
            <button
              type="button"
              onClick={() => {
                handleLogout();
                navigate("home");
              }}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#141418] border border-white/12 rounded-md hover:bg-[#27272A] transition-colors"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          className="mt-6 mb-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Dashboard sections"
        >
          {tabs.map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors ${
                activeTab === t.id
                  ? "bg-white text-[#09090B] border-white"
                  : "bg-[#111114] text-[#A1A1AA] border-white/10 hover:border-white/25 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW — Dashboard 15 Layout */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Performance KPI Strip */}
            <div className="rounded-xl border border-white/10 bg-[#111114] overflow-hidden">
              <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/10">
                <h2 className="font-heading text-sm font-semibold text-white">
                  Performance
                </h2>
                <span className="text-xs text-[#71717A]">
                  {range === "all" ? "All time" : `Last ${range} days`}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                {isLister ? (
                  <>
                    <KpiCard
                      label="Estimated earnings"
                      value={`₹${totalRevenueOrSpent.toLocaleString("en-IN")}`}
                      sub={`${requestsReceived.length} booking${requestsReceived.length === 1 ? "" : "s"}`}
                    />
                    <KpiCard
                      label="Bookings received"
                      value={requestsReceived.length}
                      sub={`${rentedOut.length} booked out`}
                    />
                    <KpiCard
                      label="Average booking"
                      value={`₹${avgOrder.toLocaleString("en-IN")}`}
                      sub="per rental order"
                    />
                    <KpiCard
                      label="Active listings"
                      value={myListings.length}
                      sub={`${myListings.filter((i) => i.isAvailable).length} available`}
                    />
                  </>
                ) : (
                  <>
                    <KpiCard
                      label="Total spent"
                      value={`₹${totalRevenueOrSpent.toLocaleString("en-IN")}`}
                      sub={`${myRentals.length} order${myRentals.length === 1 ? "" : "s"}`}
                    />
                    <KpiCard
                      label="Total bookings"
                      value={myRentals.length}
                      sub={`${activeRentals.length} active now`}
                    />
                    <KpiCard
                      label="Average order"
                      value={`₹${avgOrder.toLocaleString("en-IN")}`}
                      sub="incl. deposit & fees"
                    />
                    <KpiCard
                      label="Saved wishlist"
                      value={myWishlistItems.length}
                      sub="items saved"
                    />
                  </>
                )}
              </div>
            </div>

            {/* Yellow Bar Chart */}
            <DailyActivityChart
              rentals={relevantRentals}
              rangeDays={range}
              isLister={isLister}
            />

            {/* Bottom 2-Column Split: Recent Orders + Top Items */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6">
              {/* Recent Orders Table */}
              <div className="rounded-xl border border-white/10 bg-[#111114] overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                  <h2 className="font-heading text-sm font-semibold text-white">
                    Recent orders
                  </h2>
                  <span className="text-xs text-[#71717A] tabular-nums">
                    {relevantRentals.length} total
                  </span>
                </div>

                {relevantRentals.length === 0 ? (
                  <div className="px-5 py-12 text-center text-sm text-[#71717A]">
                    No bookings recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-[11px] font-medium text-[#71717A]">
                          <th className="px-5 py-3">Order</th>
                          <th className="px-3 py-3">Item</th>
                          <th className="px-3 py-3 text-right">Days</th>
                          <th className="px-3 py-3 text-right">Total</th>
                          <th className="px-3 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {relevantRentals.slice(0, 6).map((r) => (
                          <tr
                            key={r.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="px-5 py-3.5 font-medium text-[#D4D4D8] tabular-nums whitespace-nowrap">
                              <span className="inline-block rounded-[4px] border border-white/12 bg-white/5 px-2 py-0.5 text-[11px]">
                                {r.receiptId}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 text-white max-w-[180px] truncate">
                              {r.itemTitle}
                            </td>
                            <td className="px-3 py-3.5 text-right text-[#A1A1AA] tabular-nums">
                              {r.days}
                            </td>
                            <td className="px-3 py-3.5 text-right font-semibold text-white tabular-nums whitespace-nowrap">
                              ₹{getRentalAmount(r).toLocaleString("en-IN")}
                            </td>
                            <td
                              className={`px-3 py-3.5 font-medium capitalize ${getStatusColor(
                                r.status,
                              )}`}
                            >
                              {r.status}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => generateReceiptPDF(r)}
                                className="inline-flex items-center gap-1 rounded-[4px] border border-white/12 bg-white/5 px-2 py-1 text-[11px] text-white hover:bg-white/15 transition-colors"
                              >
                                <FileText size={12} />
                                PDF
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Top Products / Items Card with Yellow Progress Bars */}
              <div className="rounded-xl border border-white/10 bg-[#111114] p-5 flex flex-col">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <h2 className="font-heading text-sm font-semibold text-white">
                    {isLister ? "Top listings" : "Top rentals"}
                  </h2>
                  <div className="inline-flex rounded-md border border-white/12 bg-[#09090B] p-0.5">
                    <button
                      type="button"
                      onClick={() => setTopMetric("revenue")}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-[4px] transition-colors ${
                        topMetric === "revenue"
                          ? "bg-white/15 text-white"
                          : "text-[#71717A] hover:text-white"
                      }`}
                    >
                      Amount
                    </button>
                    <button
                      type="button"
                      onClick={() => setTopMetric("count")}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-[4px] transition-colors ${
                        topMetric === "count"
                          ? "bg-white/15 text-white"
                          : "text-[#71717A] hover:text-white"
                      }`}
                    >
                      Count
                    </button>
                  </div>
                </div>

                {topItems.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center py-10 text-xs text-[#71717A] text-center">
                    Your most active items will appear here.
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    {topItems.map((it, idx) => {
                      const val =
                        topMetric === "revenue" ? it.revenue : it.count;
                      const pct = Math.max((val / topMax) * 100, 6);
                      return (
                        <div key={it.title}>
                          <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                            <span className="truncate text-[#E4E4E7]">
                              <span className="text-[#71717A] tabular-nums mr-2">
                                {idx + 1}
                              </span>
                              {it.title}
                            </span>
                            <span className="shrink-0 font-semibold text-white tabular-nums">
                              {topMetric === "revenue"
                                ? `₹${val.toLocaleString("en-IN")}`
                                : val}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-sm bg-white/10 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-sm bg-[#FACC15] transition-all duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "active" && (
          <div className="space-y-3">
            {activeRentals.length === 0 ? (
              <EmptyState
                title="No active rentals"
                description="Browse items nearby to book your first rental."
                actionLabel="Browse Items"
                onAction={() => navigate("rent")}
              />
            ) : (
              activeRentals.map((r) => <RentalCard key={r.id} rental={r} />)
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-3">
            {myRentals.length === 0 ? (
              <EmptyState
                title="No rental history yet"
                description="Your completed and active bookings will appear here."
              />
            ) : (
              myRentals.map((r) => <RentalCard key={r.id} rental={r} />)
            )}
          </div>
        )}

        {activeTab === "wishlist" && (
          <div className="space-y-3">
            {myWishlistItems.length === 0 ? (
              <EmptyState
                title="Your wishlist is empty"
                description="Click the heart icon on any listing to save it here."
                actionLabel="Browse Items"
                onAction={() => navigate("rent")}
              />
            ) : (
              myWishlistItems.map((it) => (
                <ItemRow
                  key={it.id}
                  item={it}
                  wished
                  onToggleWish={toggleWishlist}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "listings" && (
          <div className="space-y-3">
            {myListings.length === 0 ? (
              <EmptyState
                title="No listings yet"
                description="Publish your first item and share idle gear locally."
                actionLabel="List an Item"
                onAction={() => navigate("list")}
              />
            ) : (
              myListings.map((it) => (
                <ItemRow
                  key={it.id}
                  item={it}
                  showStatus
                  onEdit={openEditModal}
                  onDelete={setDeletingItem}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "rented-out" && (
          <div className="space-y-3">
            {rentedOut.length === 0 ? (
              <EmptyState
                title="Nothing booked out right now"
                description="All your published items are currently available."
              />
            ) : (
              rentedOut.map((it) => <ItemRow key={it.id} item={it} showStatus />)
            )}
          </div>
        )}

        {activeTab === "requests" && (
          <div className="space-y-3">
            {requestsReceived.length === 0 ? (
              <EmptyState
                title="No booking requests yet"
                description="Bookings made on your listings will appear here."
              />
            ) : (
              requestsReceived.map((r) => (
                <RentalCard
                  key={r.id}
                  rental={r}
                  isRequest
                  onStatusChange={updateRentalStatus}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "my-rentals" && (
          <div className="space-y-3">
            {myRentals.length === 0 ? (
              <EmptyState
                title="No rentals yet"
                description="As a lister, you can also rent items from other members."
                actionLabel="Browse Items"
                onAction={() => navigate("rent")}
              />
            ) : (
              myRentals.map((r) => <RentalCard key={r.id} rental={r} />)
            )}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="rounded-xl border border-white/10 bg-[#111114] p-6">
            <h2 className="font-heading text-base font-semibold text-white">
              Account Details &amp; Role
            </h2>
            <div className="mt-4 divide-y divide-white/10 text-sm mb-6">
              {[
                ["Name", user.name],
                ["Email", user.email],
                ["Phone", user.phone || "Not provided"],
                ["City", user.city || "Not provided"],
                ["Role", isLister ? "Lister" : "Renter"],
                ["Member since", user.joinedDate || "Today"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2.5">
                  <span className="text-[#A1A1AA]">{k}</span>
                  <strong className="text-white font-medium">{v}</strong>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setShowRoleModal(true)}
                className="px-4 py-2 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7]"
              >
                Change Role
              </button>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  navigate("home");
                }}
                className="px-4 py-2 text-sm font-medium text-red-400 bg-red-500/10 border border-red-500/30 rounded-md hover:bg-red-500/20"
              >
                Log out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Role Switch Modal */}
      {showRoleModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setShowRoleModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-xl border border-white/15 bg-[#111114] p-6 shadow-2xl text-white"
          >
            <h2 className="font-heading text-lg font-semibold text-white">
              Switch Role
            </h2>
            <p className="mt-1 text-sm text-[#A1A1AA] mb-5">
              Choose how you want to use QuickRent.
            </p>
            <div className="space-y-2.5">
              {[
                {
                  role: "renter",
                  title: "Renter",
                  desc: "Browse and book items from local owners.",
                },
                {
                  role: "lister",
                  title: "Lister",
                  desc: "List your items and also rent from others.",
                },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.role}
                  onClick={() => {
                    updateUserRole(opt.role);
                    setShowRoleModal(false);
                    setActiveTab("overview");
                  }}
                  className={`w-full text-left p-4 rounded-md border transition-colors ${
                    user.role === opt.role
                      ? "border-[#FACC15] bg-[#FACC15]/10"
                      : "border-white/12 bg-[#18181B] hover:border-white/30"
                  }`}
                >
                  <strong className="block text-sm font-semibold text-white">
                    {opt.title} {user.role === opt.role ? "(Current)" : ""}
                  </strong>
                  <span className="text-xs text-[#A1A1AA]">{opt.desc}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowRoleModal(false)}
              className="mt-4 w-full px-4 py-2 text-sm font-medium text-white bg-[#18181B] border border-white/12 rounded-md hover:bg-[#27272A]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Edit Listing Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setEditingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-listing-title"
            className="w-full max-w-lg rounded-xl border border-white/15 bg-[#111114] p-6 shadow-2xl max-h-[90vh] overflow-y-auto text-white"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2
                id="edit-listing-title"
                className="font-heading text-lg font-semibold text-white"
              >
                Edit Listing
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingItem(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#A1A1AA] hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              {editError && (
                <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {editError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="edit-title">
                  Item Title *
                </label>
                <input
                  id="edit-title"
                  className="w-full rounded-md border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-white outline-none focus:border-[#FACC15]"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="edit-price">
                    Rent per day (₹) *
                  </label>
                  <input
                    id="edit-price"
                    className="w-full rounded-md border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-white tabular-nums outline-none focus:border-[#FACC15]"
                    inputMode="numeric"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        price: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="edit-deposit">
                    Refundable Deposit (₹) *
                  </label>
                  <input
                    id="edit-deposit"
                    className="w-full rounded-md border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-white tabular-nums outline-none focus:border-[#FACC15]"
                    inputMode="numeric"
                    value={editForm.deposit}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        deposit: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="edit-city">
                    City *
                  </label>
                  <input
                    id="edit-city"
                    className="w-full rounded-md border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-white outline-none focus:border-[#FACC15]"
                    value={editForm.city}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, city: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="edit-condition">
                    Condition
                  </label>
                  <select
                    id="edit-condition"
                    className="w-full rounded-md border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-white outline-none focus:border-[#FACC15]"
                    value={editForm.condition}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        condition: e.target.value,
                      }))
                    }
                  >
                    {EDIT_CONDITIONS.map((c) => (
                      <option key={c} value={c} className="bg-[#09090B] text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5" htmlFor="edit-desc">
                  Description
                </label>
                <textarea
                  id="edit-desc"
                  rows={3}
                  className="w-full rounded-md border border-white/15 bg-[#09090B] px-3 py-2 text-sm text-white outline-none focus:border-[#FACC15]"
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#18181B] border border-white/12 rounded-md hover:bg-[#27272A]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-[#09090B] bg-[#FACC15] rounded-md hover:bg-[#FDE047]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setDeletingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-listing-title"
            className="w-full max-w-sm rounded-xl border border-white/15 bg-[#111114] p-6 shadow-2xl text-white"
          >
            <h2
              id="delete-listing-title"
              className="font-heading text-lg font-semibold text-white"
            >
              Delete Listing?
            </h2>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Are you sure you want to remove{" "}
              <strong className="text-white font-medium">
                {deletingItem.title}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-[#18181B] border border-white/12 rounded-md hover:bg-[#27272A]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteItem(deletingItem.id);
                  setDeletingItem(null);
                }}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-[#B91C1C] rounded-md hover:bg-[#991B1B]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
