import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  motion as Motion,
  AnimatePresence,
  MotionConfig,
} from "motion/react";
import {
  Package,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";

function CardMedia({ item }) {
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
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default function AvailableShowcase({ items, navigate }) {
  const routerNavigate = useNavigate();
  const [index, setIndex] = useState(0);

  const featured = items.filter((item) => item.isAvailable).slice(0, 3);
  const safeIndex = featured.length > 0 ? index % featured.length : 0;
  const current = featured[safeIndex];

  const openItem = (id) => routerNavigate(`/items/${id}`);
  const prev = () =>
    setIndex((i) => (i - 1 + featured.length) % featured.length);
  const next = () => setIndex((i) => (i + 1) % featured.length);

  return (
    <MotionConfig reducedMotion="user">
      <section className="bg-[#F8FAFC] border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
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

          {featured.length === 0 ? (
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
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 sm:gap-10 items-center rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-8 lg:p-10 overflow-hidden">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] tabular-nums">
                    0{safeIndex + 1} / 0{featured.length} · {current.category}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded-md border bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]">
                    Available
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <Motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="mt-3"
                  >
                    <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B] leading-tight">
                      {current.title}
                    </h3>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#4B5563]">
                      <MapPin size={14} strokeWidth={1.75} />
                      {current.city} · {current.condition}
                    </p>
                    <p className="mt-3 text-sm text-[#6B7280] leading-relaxed line-clamp-2 max-w-md">
                      {current.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-baseline gap-2">
                      <span className="font-heading text-2xl font-semibold text-[#09090B] tabular-nums">
                        ₹{current.price}
                      </span>
                      <span className="text-sm text-[#4B5563]">/ day</span>
                      <span className="text-xs text-[#6B7280] tabular-nums">
                        (₹{current.deposit} refundable deposit)
                      </span>
                    </div>
                  </Motion.div>
                </AnimatePresence>

                <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openItem(current.id)}
                    className="inline-flex items-center gap-2 rounded-md bg-[#09090B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27272A] transition-colors"
                  >
                    View &amp; Book
                    <ArrowRight size={15} strokeWidth={2} />
                  </button>
                  {featured.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Previous item"
                        onClick={prev}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#09090B] hover:border-[#09090B] hover:bg-[#09090B] hover:text-white transition-colors"
                      >
                        <ChevronLeft size={17} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next item"
                        onClick={next}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#09090B] hover:border-[#09090B] hover:bg-[#09090B] hover:text-white transition-colors"
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Stacked Card Deck */}
              <div className="relative h-[280px] sm:h-[340px] w-full flex items-center justify-center">
                {featured.map((item, idx) => {
                  const offset =
                    (idx - safeIndex + featured.length) % featured.length;
                  const isFront = offset === 0;
                  const rotate = offset === 0 ? 0 : offset === 1 ? 5 : -5;
                  const translateX = offset === 0 ? 0 : offset === 1 ? 22 : -22;
                  const translateY = offset * 10;
                  const scale = 1 - offset * 0.06;

                  return (
                    <Motion.div
                      key={item.id}
                      onClick={() =>
                        isFront ? openItem(item.id) : setIndex(idx)
                      }
                      animate={{
                        rotate,
                        x: translateX,
                        y: translateY,
                        scale,
                        zIndex: featured.length - offset,
                        opacity: offset > 2 ? 0 : 1 - offset * 0.14,
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 24,
                      }}
                      className="absolute w-[84%] max-w-[330px] cursor-pointer rounded-lg border border-[#E5E7EB] bg-white shadow-lg overflow-hidden"
                    >
                      <CardMedia item={item} />
                      <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                        <p className="truncate font-heading text-sm font-semibold text-[#09090B]">
                          {item.title}
                        </p>
                        <span className="shrink-0 text-sm font-semibold text-[#09090B] tabular-nums">
                          ₹{item.price}/d
                        </span>
                      </div>
                    </Motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}
