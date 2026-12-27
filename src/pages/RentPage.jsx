import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Heart,
  Package,
  Camera,
  Bike,
  Speaker,
  Tent,
  Wrench,
  Sofa,
  LayoutGrid,
} from "lucide-react";
import { useApp, useAuth } from "../context/AuthContext";
import ItemDetailPage from "./ItemDetailPage";

const CATS = [
  { name: "All", icon: LayoutGrid },
  { name: "Electronics", icon: Camera },
  { name: "Vehicles", icon: Bike },
  { name: "Party & Events", icon: Speaker },
  { name: "Sports & Outdoor", icon: Tent },
  { name: "Tools & Equipment", icon: Wrench },
  { name: "Furniture & Appliances", icon: Sofa },
];

function ListingMedia({ item, isWished, onWishClick, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = item.images?.[0] || item.image || null;

  return (
    <div
      onClick={onOpen}
      className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6] cursor-pointer"
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={item.title}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-gray-400">
          <Package size={36} strokeWidth={1.4} aria-hidden="true" />
        </div>
      )}

      <span
        className={`absolute top-3 left-3 px-2.5 py-1 text-xs font-medium rounded-md border ${
          item.isAvailable
            ? "bg-white/95 text-green-700 border-green-200"
            : "bg-white/95 text-red-700 border-red-200"
        }`}
      >
        {item.isAvailable ? "Available" : "Booked"}
      </span>

      <button
        type="button"
        aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
        onClick={onWishClick}
        className={`absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-md border bg-white/95 transition-colors ${
          isWished
            ? "border-red-200 text-red-600"
            : "border-gray-200 text-gray-600 hover:text-gray-900"
        }`}
      >
        <Heart
          size={16}
          strokeWidth={1.75}
          fill={isWished ? "currentColor" : "none"}
        />
      </button>
    </div>
  );
}

export default function RentPage({ navigate, openAuth }) {
  const { items, wishlist, toggleWishlist } = useApp();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("q") || "";
  const cat = searchParams.get("category") || "All";
  const city = searchParams.get("city") || "All";
  const [sortBy, setSortBy] = useState("newest");
  const [detailItem, setDetailItem] = useState(null);

  const cities = [
    "All",
    ...Array.from(new Set(items.map((i) => i.city).filter(Boolean))).sort(),
  ];

  const syncUrl = (nextQ, nextCat, nextCity) => {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextCat && nextCat !== "All") params.set("category", nextCat);
    if (nextCity && nextCity !== "All") params.set("city", nextCity);
    setSearchParams(params, { replace: true });
  };

  const filtered = items
    .filter((it) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        it.title.toLowerCase().includes(q) ||
        it.city.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q);
      const matchCat = cat === "All" || it.category === cat;
      const matchCity = city === "All" || it.city === city;
      return matchSearch && matchCat && matchCity;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return Number(a.price) - Number(b.price);
      if (sortBy === "price-high") return Number(b.price) - Number(a.price);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  if (detailItem) {
    const liveItem = items.find((i) => i.id === detailItem.id) || detailItem;
    return (
      <ItemDetailPage
        item={liveItem}
        navigate={(page) => {
          setDetailItem(null);
          if (page !== "rent") navigate(page);
        }}
        openAuth={openAuth}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111827]">
            Browse Items
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
            Filter available product rentals by keyword, city, and category.
          </p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-3">
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md border border-gray-300 bg-white focus-within:border-[#09090B] focus-within:ring-2 focus-within:ring-[#09090B]/20">
              <Search size={17} strokeWidth={1.75} className="text-gray-400 shrink-0" />
              <input
                type="text"
                value={search}
                aria-label="Search rentals"
                placeholder="Search cameras, tools, vehicles, or city"
                onChange={(e) => {
                  syncUrl(e.target.value, cat, city);
                }}
                className="w-full bg-transparent text-sm text-[#111827] placeholder:text-gray-400 outline-none"
              />
            </div>

            <div className="flex items-center gap-2 px-3 py-2.5 rounded-md border border-gray-300 bg-white focus-within:border-[#09090B] focus-within:ring-2 focus-within:ring-[#09090B]/20">
              <MapPin size={17} strokeWidth={1.75} className="text-gray-400 shrink-0" />
              <select
                value={city}
                aria-label="Filter by city"
                onChange={(e) => {
                  syncUrl(search, cat, e.target.value);
                }}
                className="w-full bg-transparent text-sm text-[#111827] outline-none"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === "All" ? "All Cities" : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center px-3 py-2.5 rounded-md border border-gray-300 bg-white focus-within:border-[#09090B] focus-within:ring-2 focus-within:ring-[#09090B]/20">
              <select
                value={sortBy}
                aria-label="Sort listings"
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent text-sm text-[#111827] outline-none"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div
            className="mt-5 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter by category"
          >
            {CATS.map((catItem) => {
              const IconComponent = catItem.icon;
              const name = catItem.name;
              const active = cat === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    syncUrl(search, name, city);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md border transition-colors ${
                    active
                      ? "bg-[#111827] text-white border-[#111827]"
                      : "bg-white text-[#4B5563] border-gray-300 hover:border-gray-400 hover:text-[#111827]"
                  }`}
                >
                  <IconComponent size={14} strokeWidth={1.75} />
                  <span>{name === "All" ? "All Categories" : name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-16">
        <div className="mb-5 flex items-center justify-between text-sm text-[#4B5563]">
          <span className="tabular-nums">
            Showing <strong className="text-[#111827]">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "item" : "items"}
          </span>
          {(search || cat !== "All" || city !== "All") && (
            <button
              type="button"
              onClick={() => {
                syncUrl("", "All", "All");
              }}
              className="text-xs font-semibold text-[#27272A] hover:text-[#52525B]"
            >
              Clear filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white py-16 px-6 text-center">
            <Package size={36} strokeWidth={1.4} className="mx-auto text-gray-400" />
            <h2 className="mt-3 font-heading text-lg font-semibold text-[#111827]">
              No items match your filters
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Try clearing your search keyword or switching to another category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const isWished = wishlist.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="group rounded-lg border border-[#E5E7EB] bg-white overflow-hidden transition-all hover:border-gray-300 hover:shadow-md flex flex-col"
                >
                  <ListingMedia
                    item={item}
                    isWished={isWished}
                    onOpen={() => setDetailItem(item)}
                    onWishClick={(e) => {
                      e.stopPropagation();
                      if (!user) {
                        openAuth("login");
                        return;
                      }
                      toggleWishlist(item.id);
                    }}
                  />

                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#27272A]">
                      {item.category}
                    </span>
                    <h2
                      onClick={() => setDetailItem(item)}
                      className="mt-1 font-heading text-base font-semibold text-[#111827] cursor-pointer hover:text-[#27272A] transition-colors"
                    >
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      {item.city} · {item.condition}
                    </p>

                    {!item.isAvailable && item.rentedTill && (
                      <p className="mt-2 text-xs text-red-700 font-medium">
                        Unavailable till{" "}
                        {new Date(item.rentedTill).toLocaleDateString("en-IN")}
                      </p>
                    )}

                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-base font-semibold text-[#111827] tabular-nums">
                          ₹{item.price}
                        </span>
                        <span className="text-xs text-[#4B5563]"> / day</span>
                        <p className="text-xs text-gray-500 tabular-nums mt-0.5">
                          ₹{item.deposit} deposit
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetailItem(item)}
                        className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                          item.isAvailable
                            ? "bg-[#09090B] text-white hover:bg-[#27272A]"
                            : "bg-white text-[#111827] border border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {item.isAvailable ? "View & Book" : "Details"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
