import { useState } from "react";
import { Package, FileText, Trash2, Lock, Pencil, CheckCircle2, XCircle, X } from "lucide-react";
import { useAuth, useApp } from "../context/AuthContext";
import { generateReceiptPDF } from "../utils/generateReceipt";

const EDIT_CONDITIONS = ["Brand New", "Excellent", "Good", "Fair"];

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
      <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-2 font-heading text-2xl font-semibold text-[#09090B] tabular-nums">
        {value}
      </p>
    </div>
  );
}

function RentalCard({ rental, isRequest, onStatusChange }) {
  const grandTotal =
    Number(rental.grandTotal) ||
    Number(rental.totalPrice || 0) +
      Number(rental.deliveryFee || 0) +
      Number(rental.deposit || 0) +
      Number(rental.platformFee || 0);

  const statusBadgeClass =
    rental.status === "cancelled"
      ? "qr-badge-danger"
      : rental.status === "completed"
        ? "qr-badge-brand"
        : "qr-badge-success";

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div>
        <h3 className="font-heading text-base font-semibold text-[#09090B]">
          {rental.itemTitle}
        </h3>
        <p className="mt-1 text-sm text-[#4B5563] tabular-nums">
          {new Date(rental.startDate).toLocaleDateString("en-IN")} to{" "}
          {new Date(rental.endDate).toLocaleDateString("en-IN")} · {rental.days}{" "}
          day{rental.days > 1 ? "s" : ""}
        </p>
        {isRequest && rental.renterName && (
          <p className="mt-1 text-xs text-[#4B5563]">
            Renter: <strong className="font-medium text-[#09090B]">{rental.renterName}</strong>
            {rental.renterPhone ? ` · ${rental.renterPhone}` : ""}
          </p>
        )}
        <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
          Order ID: {rental.receiptId}
          {rental.invoiceNumber ? ` · Invoice: ${rental.invoiceNumber}` : ""}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={`qr-badge ${statusBadgeClass} capitalize`}>
            {rental.status}
          </span>
          <span className="qr-badge qr-badge-brand">
            {rental.paymentStatus || "Confirmed"}
          </span>
        </div>

        {isRequest && onStatusChange && (rental.status === "pending" || rental.status === "active") && (
          <div className="mt-3 flex flex-wrap gap-2">
            {rental.status === "pending" && (
              <button
                type="button"
                onClick={() => onStatusChange(rental.id, "active")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#09090B] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors"
              >
                <CheckCircle2 size={13} strokeWidth={1.75} />
                Mark Active
              </button>
            )}
            {rental.status === "active" && (
              <button
                type="button"
                onClick={() => onStatusChange(rental.id, "completed")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#09090B] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors"
              >
                <CheckCircle2 size={13} strokeWidth={1.75} />
                Mark Completed
              </button>
            )}
            <button
              type="button"
              onClick={() => onStatusChange(rental.id, "cancelled")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#FECACA] bg-white text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
            >
              <XCircle size={13} strokeWidth={1.75} />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="sm:text-right shrink-0">
        <p className="font-heading text-lg font-semibold text-[#09090B] tabular-nums">
          ₹{grandTotal}
        </p>
        <p className="text-xs text-[#6B7280] tabular-nums">
          incl. ₹{rental.deposit} deposit
        </p>
        <button
          type="button"
          onClick={() => generateReceiptPDF(rental)}
          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#09090B] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors"
        >
          <FileText size={14} strokeWidth={1.75} />
          Invoice &amp; Receipt
        </button>
      </div>
    </div>
  );
}

function ItemRow({ item, showStatus, wished, onToggleWish, onEdit, onDelete }) {
  const [imgFailed, setImgFailed] = useState(false);
  const thumb = item.images?.[0] || item.image || null;

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="h-14 w-14 rounded-md overflow-hidden border border-[#E5E7EB] bg-[#F3F4F6] flex items-center justify-center shrink-0">
          {thumb && !imgFailed ? (
            <img
              src={thumb}
              alt={item.title}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package size={20} strokeWidth={1.5} className="text-gray-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-heading text-sm font-semibold text-[#09090B] truncate">
            {item.title}
          </p>
          <p className="text-xs text-[#4B5563] mt-0.5 tabular-nums">
            {item.city} · ₹{item.price}/day
          </p>
          {showStatus && (
            <div className="mt-1.5">
              <span
                className={`qr-badge ${
                  item.isAvailable ? "qr-badge-success" : "qr-badge-danger"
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D1D5DB] bg-white text-xs font-medium text-[#09090B] hover:bg-[#F3F4F6] transition-colors"
          >
            <Pencil size={13} strokeWidth={1.75} />
            Edit
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#FECACA] bg-white text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
          >
            <Trash2 size={13} strokeWidth={1.75} />
            Delete
          </button>
        )}
        {wished && (
          <button
            type="button"
            onClick={() => onToggleWish(item.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D1D5DB] bg-white text-xs font-medium text-[#09090B] hover:bg-[#F3F4F6]"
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
    <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-12 text-center">
      <h3 className="font-heading text-base font-semibold text-[#09090B]">
        {title}
      </h3>
      <p className="mt-1 text-sm text-[#4B5563]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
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

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-8 text-center">
          <Lock size={28} strokeWidth={1.5} className="mx-auto text-[#09090B] mb-3" />
          <h1 className="font-heading text-xl font-semibold text-[#09090B]">
            Please log in
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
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
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="bg-[#09090B] text-white border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-md bg-white text-[#09090B] flex items-center justify-center font-heading text-2xl font-semibold shrink-0">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="font-heading text-2xl font-semibold text-white">
                {user.name}
              </h1>
              <p className="text-sm text-[#A1A1AA] mt-0.5">
                {user.email} ·{" "}
                <span className="text-white capitalize">
                  {isLister ? "Lister" : "Renter"} account
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className="px-4 py-2 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
            >
              Switch Role
            </button>
            <button
              type="button"
              onClick={() => {
                handleLogout();
                navigate("home");
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#18181B] border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div
          className="mb-6 flex flex-wrap gap-2"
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
                  ? "bg-[#09090B] text-white border-[#09090B]"
                  : "bg-white text-[#4B5563] border-[#D1D5DB] hover:border-[#09090B] hover:text-[#09090B]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {isLister ? (
                <>
                  <StatCard label="Total Listings" value={myListings.length} />
                  <StatCard label="Booked Out" value={rentedOut.length} />
                  <StatCard label="Bookings Received" value={requestsReceived.length} />
                  <StatCard
                    label="Estimated Earnings"
                    value={`₹${requestsReceived.reduce((sum, r) => sum + Number(r.totalPrice || 0), 0)}`}
                  />
                </>
              ) : (
                <>
                  <StatCard label="Active Rentals" value={activeRentals.length} />
                  <StatCard label="Total Bookings" value={myRentals.length} />
                  <StatCard label="Saved Wishlist" value={myWishlistItems.length} />
                  <StatCard
                    label="Total Spent"
                    value={`₹${myRentals.reduce((sum, r) => sum + Number(r.grandTotal || r.totalPrice || 0), 0)}`}
                  />
                </>
              )}
            </div>

            <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
              <h2 className="font-heading text-base font-semibold text-[#09090B] mb-4">
                Account Details
              </h2>
              <div className="divide-y divide-gray-100 text-sm">
                {[
                  ["Name", user.name],
                  ["Email", user.email],
                  ["Phone", user.phone || "Not provided"],
                  ["City", user.city || "Not provided"],
                  ["Role", isLister ? "Lister" : "Renter"],
                  ["Member since", user.joinedDate || "Today"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-2.5">
                    <span className="text-[#6B7280]">{k}</span>
                    <strong className="text-[#09090B] font-medium">{v}</strong>
                  </div>
                ))}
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
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-heading text-base font-semibold text-[#09090B]">
              Account Role
            </h2>
            <p className="mt-1 text-sm text-[#4B5563] mb-5">
              Switch between Renter and Lister modes anytime.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setShowRoleModal(true)}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A]"
              >
                Change Role
              </button>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  navigate("home");
                }}
                className="px-4 py-2 text-sm font-medium text-[#B91C1C] bg-white border border-[#FECACA] rounded-md hover:bg-[#FEF2F2]"
              >
                Log out
              </button>
            </div>
          </div>
        )}
      </div>

      {showRoleModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setShowRoleModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-6 shadow-xl"
          >
            <h2 className="font-heading text-lg font-semibold text-[#09090B]">
              Switch Role
            </h2>
            <p className="mt-1 text-sm text-[#4B5563] mb-5">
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
                      ? "border-[#09090B] bg-[#F4F4F5]"
                      : "border-[#E5E7EB] bg-white hover:border-[#9CA3AF]"
                  }`}
                >
                  <strong className="block text-sm font-semibold text-[#09090B]">
                    {opt.title} {user.role === opt.role ? "(Current)" : ""}
                  </strong>
                  <span className="text-xs text-[#6B7280]">{opt.desc}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowRoleModal(false)}
              className="mt-4 w-full px-4 py-2 text-sm font-medium text-[#09090B] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setEditingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-listing-title"
            className="w-full max-w-lg rounded-lg border border-[#E5E7EB] bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2
                id="edit-listing-title"
                className="font-heading text-lg font-semibold text-[#09090B]"
              >
                Edit Listing
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingItem(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#09090B]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              {editError && (
                <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                  {editError}
                </div>
              )}

              <div>
                <label className="qr-label" htmlFor="edit-title">
                  Item Title *
                </label>
                <input
                  id="edit-title"
                  className="qr-input"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="qr-label" htmlFor="edit-price">
                    Rent per day (₹) *
                  </label>
                  <input
                    id="edit-price"
                    className="qr-input tabular-nums"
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
                  <label className="qr-label" htmlFor="edit-deposit">
                    Refundable Deposit (₹) *
                  </label>
                  <input
                    id="edit-deposit"
                    className="qr-input tabular-nums"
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
                  <label className="qr-label" htmlFor="edit-city">
                    City *
                  </label>
                  <input
                    id="edit-city"
                    className="qr-input"
                    value={editForm.city}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, city: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="qr-label" htmlFor="edit-condition">
                    Condition
                  </label>
                  <select
                    id="edit-condition"
                    className="qr-select"
                    value={editForm.condition}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        condition: e.target.value,
                      }))
                    }
                  >
                    {EDIT_CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="qr-label" htmlFor="edit-desc">
                  Description
                </label>
                <textarea
                  id="edit-desc"
                  rows={3}
                  className="qr-textarea"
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
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-[#09090B] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setDeletingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-listing-title"
            className="w-full max-w-sm rounded-lg border border-[#E5E7EB] bg-white p-6 shadow-xl"
          >
            <h2
              id="delete-listing-title"
              className="font-heading text-lg font-semibold text-[#09090B]"
            >
              Delete Listing?
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Are you sure you want to remove{" "}
              <strong className="text-[#09090B] font-medium">
                {deletingItem.title}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 px-4 py-2 text-sm font-medium text-[#09090B] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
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
