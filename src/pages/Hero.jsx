import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  ReceiptText,
  ShieldCheck,
  LockKeyhole,
  Camera,
  Bike,
  Speaker,
  Tent,
  Wrench,
  Sofa,
  Package,
  ArrowRight,
  ChevronDown,
  Check,
} from "lucide-react";
import { useApp, useAuth } from "../context/AuthContext";
import GhostFibers from "../components/backgrounds/GhostFibers";

const CATEGORIES = [
  { name: "Electronics", icon: Camera },
  { name: "Vehicles", icon: Bike },
  { name: "Party & Events", icon: Speaker },
  { name: "Sports & Outdoor", icon: Tent },
  { name: "Tools & Equipment", icon: Wrench },
  { name: "Furniture & Appliances", icon: Sofa },
];

const VALUE_PROPS = [
  {
    icon: ReceiptText,
    title: "Transparent Daily Rates",
    desc: "Every listing clearly shows daily rent, refundable security deposit, and the 2% service fee before you book.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Local Listings",
    desc: "Each product includes condition grading, clear city location, and availability status from local owners.",
  },
  {
    icon: LockKeyhole,
    title: "Secure Razorpay Checkout",
    desc: "Confirm dates, review delivery or pickup details, and generate itemized digital invoices from your dashboard.",
  },
];

const FAQS = [
  {
    q: "How do refundable security deposits work?",
    a: "Each item owner sets a refundable deposit amount shown upfront on the listing. The deposit is returned after the item is returned on time and inspected in the same condition.",
  },
  {
    q: "What happens if I need to cancel or change dates?",
    a: "Reach out to the item owner or contact support@quickrent.in with your order ID as early as possible before pickup so the dates can be updated or cancelled.",
  },
  {
    q: "Can both renters and owners use the same account?",
    a: "Yes. You can switch between Renter mode and Lister mode anytime from your account dashboard settings.",
  },
  {
    q: "How are pickup and delivery handled?",
    a: "You can choose Home Delivery or Self Pickup during checkout. After booking confirmation, contact details and fulfillment timing appear on your Invoice and Receipt.",
  },
  {
    q: "Are there any hidden brokerage charges?",
    a: "No. Renters see the daily rate multiplied by rental days, the delivery fee if selected, the refundable deposit, and a flat 2% platform fee before confirming.",
  },
  {
    q: "Where can I download my invoice and receipt?",
    a: "Open your Dashboard from the top menu to view active and past bookings and download or print an itemized Tax Invoice and Payment Receipt anytime.",
  },
];

function ItemCardMedia({ item }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = item.images?.[0] || item.image || null;

  if (!src || imgFailed) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#F3F4F6] text-gray-400">
        <Package size={36} strokeWidth={1.4} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6]">
      <img
        src={src}
        alt={item.title}
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export default function Hero({ navigate }) {
  const { items } = useApp();
  const { user } = useAuth();
  const routerNavigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const cities = Array.from(
    new Set(items.map((item) => item.city).filter(Boolean)),
  ).sort();

  const featuredItems = items.slice(0, 6);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    const qs = params.toString();
    routerNavigate(qs ? `/rent?${qs}` : "/rent");
  };

  return (
    <div className="w-full bg-white text-[#09090B]">
      {/* 1. Dark Obsidian Hero + GhostFibers */}
      <section
        id="qr-hero-section"
        className="relative overflow-hidden bg-[#09090B] text-white min-h-[100svh] flex items-center"
      >
        <GhostFibers speed={1} opacity={0.9} />

        <div className="relative z-10 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-20 sm:pt-32 sm:pb-24">
          <div className="max-w-4xl">
            <h1 className="font-heading text-4xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-tight leading-[1.03] text-white">
              TAP. RENT.
              <br />
              <span className="text-[#A1A1AA]">MOVE.</span> NOW!
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-2xl">
              Borrow anything from anyone around you. Cameras, bikes, tools, and
              event gear at clear daily rates.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-10 rounded-lg bg-[#141418]/90 backdrop-blur-md border border-white/15 p-2 shadow-2xl max-w-5xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_auto] gap-2">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md border border-white/12 bg-[#09090B]/60 focus-within:border-white/40">
                <Search
                  size={18}
                  strokeWidth={1.75}
                  className="text-[#A1A1AA] shrink-0"
                />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="What do you need?"
                  aria-label="Search keyword"
                  className="w-full bg-transparent text-sm text-white placeholder:text-[#71717A] outline-none"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-2.5 rounded-md border border-white/12 bg-[#09090B]/60 focus-within:border-white/40">
                <MapPin
                  size={18}
                  strokeWidth={1.75}
                  className="text-[#A1A1AA] shrink-0"
                />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  aria-label="Location"
                  className="w-full bg-transparent text-sm text-white outline-none"
                >
                  <option value="" className="bg-[#141418] text-white">
                    Location (All cities)
                  </option>
                  {cities.map((c) => (
                    <option
                      key={c}
                      value={c}
                      className="bg-[#141418] text-white"
                    >
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center px-3 py-2.5 rounded-md border border-white/12 bg-[#09090B]/60 focus-within:border-white/40">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Category"
                  className="w-full bg-transparent text-sm text-white outline-none"
                >
                  <option value="" className="bg-[#141418] text-white">
                    All Categories
                  </option>
                  {CATEGORIES.map((cat) => (
                    <option
                      key={cat.name}
                      value={cat.name}
                      className="bg-[#141418] text-white"
                    >
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors shrink-0"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. 3-Column Value Strip (Light #FFFFFF) */}
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {VALUE_PROPS.map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#E5E7EB] bg-white p-7 sm:p-8 shadow-xs transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8FAFC] text-[#09090B]">
                      <IconComponent size={22} strokeWidth={1.5} />
                    </div>
                    <span className="font-heading text-xs font-medium tracking-wider text-[#6B7280] tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <h2 className="font-heading text-lg font-semibold text-[#09090B]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Available Near You Grid (Light #F8FAFC) */}
      <section className="bg-[#F8FAFC] border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
                Available Near You
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
                Browse current product listings ready to reserve.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("rent")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#09090B] hover:text-[#4B5563] transition-colors self-start sm:self-auto"
            >
              <span>View all</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </button>
          </div>

          {featuredItems.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-white py-14 px-6 text-center">
              <Package
                size={32}
                strokeWidth={1.5}
                className="mx-auto text-gray-400"
              />
              <h3 className="mt-3 font-heading text-base font-semibold text-[#09090B]">
                No listings available yet
              </h3>
              <p className="mt-1 text-sm text-[#4B5563]">
                Switch to a lister account to publish the first item.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredItems.map((item) => (
                <article
                  key={item.id}
                  onClick={() =>
                    routerNavigate(`/rent?q=${encodeURIComponent(item.title)}`)
                  }
                  className="group cursor-pointer rounded-lg border border-[#E5E7EB] bg-white overflow-hidden transition-all hover:border-[#D1D5DB] hover:shadow-md flex flex-col"
                >
                  <ItemCardMedia item={item} />
                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-heading text-base font-semibold text-[#09090B] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      {item.city} · {item.condition}
                    </p>

                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-3 mt-4">
                      <div>
                        <span className="text-base font-semibold text-[#09090B] tabular-nums">
                          ₹{item.price}
                        </span>
                        <span className="text-xs text-[#4B5563]"> / day</span>
                        <p className="text-xs text-[#6B7280] tabular-nums mt-0.5">
                          ₹{item.deposit} refundable deposit
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                          item.isAvailable
                            ? "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]"
                            : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Booked"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Browse by Category (Light #FFFFFF) */}
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
              Jump straight to the equipment type you need.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((categoryItem) => {
              const IconComponent = categoryItem.icon;
              const name = categoryItem.name;
              const count = items.filter((it) => it.category === name).length;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() =>
                    routerNavigate(`/rent?category=${encodeURIComponent(name)}`)
                  }
                  className="flex items-center justify-between gap-4 p-5 rounded-lg border border-[#E5E7EB] bg-white text-left hover:border-[#09090B] hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8FAFC] text-[#09090B]">
                      <IconComponent size={20} strokeWidth={1.5} />
                    </span>
                    <div>
                      <span className="block font-heading text-base font-semibold text-[#09090B]">
                        {name}
                      </span>
                      <span className="block text-sm text-[#4B5563] tabular-nums">
                        {count} {count === 1 ? "listing" : "listings"}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    size={17}
                    strokeWidth={1.75}
                    className="text-[#6B7280] shrink-0"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Dark Obsidian How It Works / Host CTA Banner */}
      <section className="relative overflow-hidden bg-[#09090B] text-white border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(55% 60% at 82% 20%, rgba(228,228,231,0.08) 0%, transparent 70%), radial-gradient(45% 50% at 15% 85%, rgba(161,161,170,0.05) 0%, transparent 70%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-white leading-tight">
                We help people rent gear they need and earn from what sits idle.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-xl">
                Whether you need a camera for a weekend shoot, power tools for a
                home repair, or sound equipment for an event, QuickRent keeps
                bookings straightforward from pickup to return.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate("rent")}
                  className="px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
                >
                  Browse Items
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(user?.role === "lister" ? "list" : "signup")
                  }
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#18181B] border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
                >
                  List an Item
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  step: "01",
                  title: "Find the right item in your city",
                  desc: "Filter listings by keyword, category, and location to inspect condition, daily rate, and deposit upfront.",
                },
                {
                  step: "02",
                  title: "Select dates and fulfillment method",
                  desc: "Choose home delivery or self pickup and review the itemized breakdown before payment.",
                },
                {
                  step: "03",
                  title: "Use and return with a receipt",
                  desc: "Coordinate handover and download your Tax Invoice and Payment Receipt anytime from your dashboard.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="flex gap-4 rounded-lg border border-white/12 bg-[#141418]/90 backdrop-blur-sm p-5"
                >
                  <span className="font-heading text-sm font-semibold text-white tabular-nums shrink-0 mt-0.5">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-white">
                      {s.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#A1A1AA] leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. For Renters & For Item Owners (Light #FFFFFF) */}
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Designed for renters and owners
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
              Clear expectations on both sides keep local sharing dependable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-7 flex flex-col">
              <h3 className="font-heading text-xl font-semibold text-[#09090B]">
                For Renters
              </h3>
              <p className="mt-2 text-sm text-[#4B5563]">
                Pay only for the days you actually need the equipment.
              </p>
              <ul className="mt-5 space-y-3 text-sm text-[#374151] flex-1">
                {[
                  "Compare daily rates and security deposits before booking",
                  "Save items to your wishlist for upcoming projects",
                  "Access active rentals, dates, and invoices in one dashboard",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check
                      size={16}
                      strokeWidth={2.2}
                      className="text-[#09090B] shrink-0 mt-0.5"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("rent")}
                className="mt-7 w-fit px-5 py-2.5 text-sm font-semibold text-white bg-[#09090B] rounded-md hover:bg-[#27272A] transition-colors"
              >
                Explore available gear
              </button>
            </div>

            <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-7 flex flex-col">
              <h3 className="font-heading text-xl font-semibold text-[#09090B]">
                For Item Owners
              </h3>
              <p className="mt-2 text-sm text-[#4B5563]">
                Put well-kept gear to work when you are not using it.
              </p>
              <ul className="mt-5 space-y-3 text-sm text-[#374151] flex-1">
                {[
                  "Set your own daily rental price and refundable deposit",
                  "Upload up to four photos and describe included accessories",
                  "Track availability, booked items, and incoming requests",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Check
                      size={16}
                      strokeWidth={2.2}
                      className="text-[#09090B] shrink-0 mt-0.5"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() =>
                  navigate(user?.role === "lister" ? "list" : "signup")
                }
                className="mt-7 w-fit px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6] transition-colors"
              >
                Create a listing
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ Accordion (Light #F8FAFC) */}
      <section className="bg-[#F8FAFC] border-b border-gray-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Frequently asked questions
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
              Straight answers on deposits, pickups, pricing, and receipts.
            </p>
          </div>

          <div className="divide-y divide-gray-200 rounded-lg border border-[#E5E7EB] bg-white">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F8FAFC] transition-colors"
                  >
                    <span className="font-heading text-sm sm:text-base font-medium text-[#09090B]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.75}
                      className={`text-[#6B7280] shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#4B5563] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
