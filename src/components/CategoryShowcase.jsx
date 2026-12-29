import { useState, useRef, useLayoutEffect, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Bike,
  Speaker,
  Tent,
  Wrench,
  Sofa,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Package,
} from "lucide-react";

const CATEGORY_META = [
  {
    name: "Electronics",
    short: "Electronics",
    icon: Camera,
    desc: "Cameras, lenses, audio gear, and creator equipment ready for shoots and projects.",
  },
  {
    name: "Vehicles",
    short: "Vehicles",
    icon: Bike,
    desc: "Bikes, scooters, and local rides maintained by owners for weekend trips or commutes.",
  },
  {
    name: "Party & Events",
    short: "Events",
    icon: Speaker,
    desc: "Sound systems, mixers, microphones, and lighting rigs for house parties and gatherings.",
  },
  {
    name: "Sports & Outdoor",
    short: "Outdoor",
    icon: Tent,
    desc: "Camping tents, trek essentials, and outdoor gear built for weekend getaways.",
  },
  {
    name: "Tools & Equipment",
    short: "Tools",
    icon: Wrench,
    desc: "Power drills, ladders, and repair kits for home improvement without buying outright.",
  },
  {
    name: "Furniture & Appliances",
    short: "Furniture",
    icon: Sofa,
    desc: "Short-term seating, tables, and home appliances for setups, events, or relocations.",
  },
];

function PreviewThumb({ item }) {
  const [failed, setFailed] = useState(false);
  const src = item.images?.[0] || item.image || null;

  if (!src || failed) {
    return (
      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F3F4F6] text-gray-400 transition-colors duration-300 group-hover/item:border-[#D4D4D8] group-hover/item:text-[#09090B]">
        <Package size={22} strokeWidth={1.5} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-md border border-[#E5E7EB] bg-[#F3F4F6]">
      <img
        src={src}
        alt={item.title}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/item:scale-110"
      />
    </div>
  );
}

export default function CategoryShowcase({ items }) {
  const routerNavigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);

  const trackRef = useRef(null);
  const tabRefs = useRef([]);
  const [indicator, setIndicator] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const activeCategory = CATEGORY_META[activeIndex];
  const ActiveIcon = activeCategory.icon;

  const categoryItems = items.filter((it) => it.category === activeCategory.name);
  const previewItems = categoryItems.slice(0, 3);
  const lowestPrice =
    categoryItems.length > 0
      ? Math.min(...categoryItems.map((it) => Number(it.price) || 0))
      : null;

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const btn = tabRefs.current[activeIndex];
      if (!btn || !trackRef.current) return;
      setIndicator({
        left: btn.offsetLeft,
        top: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
        ready: true,
      });
    };

    updateIndicator();
    const ro = new ResizeObserver(updateIndicator);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", updateIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [activeIndex]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!trackRef.current?.contains(document.activeElement)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = (activeIndex + 1) % CATEGORY_META.length;
        setActiveIndex(next);
        tabRefs.current[next]?.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = (activeIndex - 1 + CATEGORY_META.length) % CATEGORY_META.length;
        setActiveIndex(prev);
        tabRefs.current[prev]?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + CATEGORY_META.length) % CATEGORY_META.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % CATEGORY_META.length);
  };

  return (
    <section className="bg-white border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
              Toggle a category to preview listings and jump straight in.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-medium text-[#6B7280] tabular-nums mr-1">
              0{activeIndex + 1} / 0{CATEGORY_META.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous category"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#09090B] transition-all duration-200 hover:border-[#09090B] hover:bg-[#09090B] hover:text-white active:scale-95"
            >
              <ChevronLeft size={16} strokeWidth={1.85} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next category"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#09090B] transition-all duration-200 hover:border-[#09090B] hover:bg-[#09090B] hover:text-white active:scale-95"
            >
              <ChevronRight size={16} strokeWidth={1.85} />
            </button>
          </div>
        </div>

        {/* Segmented Toggle Bar with Sliding Indicator */}
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Equipment categories"
          className="relative flex flex-wrap gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-1.5 mb-6"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute rounded-md bg-[#09090B] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: indicator.left,
              top: indicator.top,
              width: indicator.width,
              height: indicator.height,
              opacity: indicator.ready ? 1 : 0,
            }}
          />

          {CATEGORY_META.map((cat, idx) => {
            const IconComponent = cat.icon;
            const active = idx === activeIndex;
            const count = items.filter((it) => it.category === cat.name).length;

            return (
              <button
                key={cat.name}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`relative z-10 inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-md transition-colors duration-200 flex-1 sm:flex-initial justify-center whitespace-nowrap ${
                  active
                    ? "text-white"
                    : "text-[#4B5563] hover:text-[#09090B]"
                }`}
              >
                <IconComponent
                  size={15}
                  strokeWidth={1.75}
                  className={`transition-transform duration-300 ${
                    active ? "scale-110" : ""
                  }`}
                />
                <span className="hidden md:inline">{cat.name}</span>
                <span className="md:hidden">{cat.short}</span>
                <span
                  className={`text-[11px] tabular-nums transition-colors duration-200 ${
                    active ? "text-white/70" : "text-[#9CA3AF]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Animated Spotlight Card */}
        <div
          key={activeCategory.name}
          role="tabpanel"
          className="qr-spotlight-enter grid grid-cols-1 lg:grid-cols-[1.05fr_1.35fr] overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-xs"
        >
          {/* Left Obsidian Feature Panel */}
          <div className="group/panel relative flex flex-col justify-between overflow-hidden bg-[#09090B] p-7 sm:p-9 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-500 group-hover/panel:opacity-100"
              style={{
                backgroundImage:
                  "radial-gradient(60% 60% at 88% 18%, rgba(255,255,255,0.12) 0%, transparent 70%)",
              }}
            />
            <ActiveIcon
              size={180}
              strokeWidth={1}
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -bottom-8 text-white/[0.045] transition-transform duration-700 ease-out group-hover/panel:scale-110 group-hover/panel:-rotate-6"
            />

            <div className="relative z-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-white/15 bg-white/10 text-white transition-transform duration-300 group-hover/panel:scale-105">
                <ActiveIcon size={22} strokeWidth={1.6} />
              </div>

              <h3 className="mt-5 font-heading text-2xl sm:text-3xl font-semibold text-white">
                {activeCategory.name}
              </h3>
              <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed max-w-md">
                {activeCategory.desc}
              </p>

              <div className="mt-6 flex flex-wrap gap-6 border-t border-white/10 pt-5">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#71717A]">
                    Listings
                  </span>
                  <span className="mt-0.5 block font-heading text-xl font-semibold text-white tabular-nums">
                    {categoryItems.length}
                  </span>
                </div>
                {lowestPrice !== null && (
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#71717A]">
                      Starting from
                    </span>
                    <span className="mt-0.5 block font-heading text-xl font-semibold text-white tabular-nums">
                      ₹{lowestPrice}
                      <span className="text-xs font-normal text-[#A1A1AA]">
                        {" "}
                        / day
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 mt-8">
              <button
                type="button"
                onClick={() =>
                  routerNavigate(
                    `/rent?category=${encodeURIComponent(activeCategory.name)}`,
                  )
                }
                className="group/cta inline-flex items-center gap-2.5 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-all duration-200 hover:bg-[#E4E4E7] active:scale-[0.98]"
              >
                <span>Explore {activeCategory.name}</span>
                <ArrowRight
                  size={16}
                  strokeWidth={2}
                  className="transition-transform duration-300 group-hover/cta:translate-x-1"
                />
              </button>
            </div>
          </div>

          {/* Right Live Preview Items */}
          <div className="flex flex-col justify-between bg-[#F8FAFC] p-6 sm:p-8">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Top picks in {activeCategory.short}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    routerNavigate(
                      `/rent?category=${encodeURIComponent(activeCategory.name)}`,
                    )
                  }
                  className="group/link inline-flex items-center gap-1 text-xs font-semibold text-[#09090B] hover:text-[#4B5563] transition-colors"
                >
                  <span>See all</span>
                  <ArrowRight
                    size={13}
                    strokeWidth={2}
                    className="transition-transform duration-200 group-hover/link:translate-x-0.5"
                  />
                </button>
              </div>

              {previewItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D1D5DB] bg-white py-12 px-6 text-center">
                  <Package
                    size={28}
                    strokeWidth={1.4}
                    className="text-gray-400"
                  />
                  <p className="mt-2.5 font-heading text-sm font-semibold text-[#09090B]">
                    No items listed in this category yet
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Explore other categories or publish the first listing.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {previewItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => routerNavigate(`/items/${item.id}`)}
                      style={{ animationDelay: `${idx * 65}ms` }}
                      className="qr-item-rise group/item flex w-full items-center gap-4 rounded-lg border border-[#E5E7EB] bg-white p-3.5 text-left transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#09090B] hover:shadow-md"
                    >
                      <PreviewThumb item={item} />

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-heading text-sm sm:text-base font-semibold text-[#09090B]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B7280]">
                          {item.city} · {item.condition}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#09090B] tabular-nums">
                            ₹{item.price}
                            <span className="text-xs font-normal text-[#6B7280]">
                              {" "}
                              / day
                            </span>
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                              item.isAvailable
                                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                            }`}
                          >
                            {item.isAvailable ? "Available" : "Booked"}
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8FAFC] text-[#6B7280] transition-all duration-300 group-hover/item:border-[#09090B] group-hover/item:bg-[#09090B] group-hover/item:text-white">
                        <ArrowUpRight
                          size={15}
                          strokeWidth={1.85}
                          className="transition-transform duration-300 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5"
                        />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Progress Dots / Bars */}
            <div className="mt-6 flex items-center gap-1.5">
              {CATEGORY_META.map((cat, idx) => (
                <button
                  key={cat.name}
                  type="button"
                  aria-label={`Jump to ${cat.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1 rounded-sm transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-8 bg-[#09090B]"
                      : "w-3 bg-[#D4D4D8] hover:bg-[#71717A]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
