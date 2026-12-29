import { useState } from "react";
import { motion as Motion, AnimatePresence, MotionConfig } from "motion/react";
import { Check, ShoppingBag, Tag, ArrowRight } from "lucide-react";

const RENTER_POINTS = [
  "Compare daily rates and security deposits before booking",
  "Save items to your wishlist for upcoming projects",
  "Access active rentals, dates, and invoices in one dashboard",
];

const OWNER_POINTS = [
  "Set your own daily rental price and refundable deposit",
  "Upload up to four compressed photos with accessories listed",
  "Track availability, booked items, and incoming requests",
];

export default function RentersOwnersCurtain({ navigate, user }) {
  const [active, setActive] = useState("renter");
  const isRenter = active === "renter";

  return (
    <MotionConfig reducedMotion="user">
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="mb-8 sm:mb-10 max-w-2xl">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Designed for renters and owners
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
              Clear expectations on both sides keep local sharing dependable.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
            <Motion.div
              layout
              tabIndex={0}
              onMouseEnter={() => setActive("renter")}
              onFocus={() => setActive("renter")}
              onClick={() => setActive("renter")}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              style={{ flex: isRenter ? 1.65 : 1 }}
              className={`cursor-pointer rounded-xl border p-6 sm:p-8 flex flex-col justify-between min-h-[220px] sm:min-h-[260px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
                isRenter
                  ? "border-[#09090B] bg-white shadow-md"
                  : "border-[#E5E7EB] bg-[#F8FAFC] hover:border-[#D1D5DB]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#09090B]">
                    <ShoppingBag size={18} strokeWidth={1.7} />
                  </span>
                  <span className="text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Rent
                  </span>
                </div>
                <h3 className="font-heading text-xl sm:text-2xl font-semibold text-[#09090B]">
                  For Renters
                </h3>
                <p className="mt-1.5 text-sm text-[#4B5563]">
                  Pay only for the days you actually need the equipment.
                </p>
                <AnimatePresence initial={false}>
                  {isRenter && (
                    <Motion.ul
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-5 space-y-2.5 text-sm text-[#374151]"
                    >
                      {RENTER_POINTS.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <Check
                            size={15}
                            strokeWidth={2.2}
                            className="text-[#09090B] shrink-0 mt-0.5"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </Motion.ul>
                  )}
                </AnimatePresence>
              </div>
              {isRenter && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("rent");
                  }}
                  className="mt-6 w-fit inline-flex items-center gap-2 rounded-md bg-[#09090B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27272A] transition-colors"
                >
                  Explore available gear
                  <ArrowRight size={15} strokeWidth={2} />
                </button>
              )}
            </Motion.div>

            <Motion.div
              layout
              tabIndex={0}
              onMouseEnter={() => setActive("owner")}
              onFocus={() => setActive("owner")}
              onClick={() => setActive("owner")}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              style={{ flex: !isRenter ? 1.65 : 1 }}
              className={`cursor-pointer rounded-xl border p-6 sm:p-8 flex flex-col justify-between min-h-[220px] sm:min-h-[260px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] ${
                !isRenter
                  ? "border-[#09090B] bg-[#09090B] text-white shadow-md"
                  : "border-[#E5E7EB] bg-[#F8FAFC] text-[#09090B] hover:border-[#D1D5DB]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors ${
                      !isRenter
                        ? "bg-[#FACC15] text-[#09090B]"
                        : "border border-[#E5E7EB] bg-white text-[#09090B]"
                    }`}
                  >
                    <Tag size={18} strokeWidth={1.8} />
                  </span>
                  <span
                    className={`text-xs font-medium uppercase tracking-wider transition-colors ${
                      !isRenter ? "text-[#FACC15]" : "text-[#6B7280]"
                    }`}
                  >
                    List
                  </span>
                </div>
                <h3
                  className={`font-heading text-xl sm:text-2xl font-semibold transition-colors ${
                    !isRenter ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  For Item Owners
                </h3>
                <p
                  className={`mt-1.5 text-sm transition-colors ${
                    !isRenter ? "text-[#A1A1AA]" : "text-[#4B5563]"
                  }`}
                >
                  Put well-kept gear to work when you are not using it.
                </p>
                <AnimatePresence initial={false}>
                  {!isRenter && (
                    <Motion.ul
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-5 space-y-2.5 text-sm text-[#D4D4D8]"
                    >
                      {OWNER_POINTS.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <Check
                            size={15}
                            strokeWidth={2.2}
                            className="text-[#FACC15] shrink-0 mt-0.5"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </Motion.ul>
                  )}
                </AnimatePresence>
              </div>
              {!isRenter && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(user?.role === "lister" ? "list" : "signup");
                  }}
                  className="mt-6 w-fit inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7] transition-colors"
                >
                  Create a listing
                  <ArrowRight size={15} strokeWidth={2} />
                </button>
              )}
            </Motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
