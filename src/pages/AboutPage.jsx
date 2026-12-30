import { useState, useRef } from "react";
import {
  motion as Motion,
  MotionConfig,
  useScroll,
  useTransform,
} from "motion/react";
import {
  Camera,
  Wrench,
  Tent,
  Bike,
  ShieldCheck,
  ReceiptText,
  MapPin,
  Package,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import LineSpiral from "../components/backgrounds/LineSpiral";

const GEAR_TYPES = [
  {
    icon: Camera,
    title: "Cameras & Electronics",
    sub: "DSLRs, mirrorless kits, laptops, and audio gear",
    category: "Electronics",
  },
  {
    icon: Bike,
    title: "Vehicles & Rides",
    sub: "Bikes and scooters for city errands or weekend trips",
    category: "Vehicles",
  },
  {
    icon: Wrench,
    title: "Tools & Equipment",
    sub: "Power drills, ladders, and repair kits",
    category: "Tools & Equipment",
  },
  {
    icon: Tent,
    title: "Outdoor & Event Gear",
    sub: "Camping tents, sound setups, and lighting rigs",
    category: "Sports & Outdoor",
  },
];

const PRINCIPLES = [
  {
    num: "01",
    icon: ReceiptText,
    title: "Upfront Pricing",
    desc: "Daily rate, delivery fee, 2% service fee, and refundable deposit are always shown before booking.",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Condition Grading",
    desc: "Owners state exact working condition and included accessories on every listing.",
  },
  {
    num: "03",
    icon: MapPin,
    title: "Local Handover",
    desc: "Choose home delivery or self pickup within your city with clear scheduling.",
  },
  {
    num: "04",
    icon: Package,
    title: "Itemized Receipts",
    desc: "Every confirmed booking generates a printable Tax Invoice and Payment Receipt.",
  },
];

export default function AboutPage({ navigate }) {
  const [activePrinciple, setActivePrinciple] = useState(0);
  const storyRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ["start end", "end start"],
  });
  const lineScale = useTransform(scrollYProgress, [0.15, 0.75], [0, 1]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-white text-[#09090B]">
        {/* Dark Obsidian Hero + LineSpiral */}
        <section className="relative overflow-hidden bg-[#09090B] text-white border-b border-white/10 min-h-[calc(100svh-64px)] flex items-center">
          <LineSpiral speed={0.85} opacity={0.95} />

          <div className="relative z-10 w-full mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center">
            <Motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-xs font-semibold uppercase tracking-widest text-[#A1A1AA]"
            >
              About QuickRent
            </Motion.p>

            <Motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.08,
                type: "spring",
                stiffness: 240,
                damping: 24,
              }}
              className="mt-4 font-heading text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.08]"
            >
              Rent what you need.
              <br />
              <span className="text-[#A1A1AA]">Share what sits idle.</span>
            </Motion.h1>

            <Motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.45 }}
              className="mx-auto mt-5 max-w-2xl text-sm sm:text-base text-[#D4D4D8] leading-relaxed"
            >
              Everyday gear from people in your city. Borrow cameras, tools,
              bikes, and event equipment at clear daily rates without buying
              things you only use once.
            </Motion.p>

            <Motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.45 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={() => navigate("rent")}
                className="group inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-all active:scale-[0.98]"
              >
                Browse Items
                <ArrowRight
                  size={15}
                  strokeWidth={2}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </button>
              <button
                type="button"
                onClick={() => navigate("list")}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#18181B]/90 border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
              >
                List an Item
              </button>
            </Motion.div>
          </div>
        </section>

        {/* Mission & Interactive Gear Categories */}
        <section
          ref={storyRef}
          className="relative bg-white border-b border-gray-200"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <Motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
                Our Mission
              </p>
              <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-semibold text-[#09090B] leading-tight">
                Practical local access without buying everything
              </h2>

              <div className="mt-5 h-[2px] w-full max-w-[120px] bg-[#E5E7EB] overflow-hidden">
                <Motion.span
                  aria-hidden="true"
                  style={{ scaleX: lineScale, transformOrigin: "left" }}
                  className="block h-full w-full bg-[#09090B]"
                />
              </div>

              <p className="mt-5 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Useful gear spends most of its life sitting in closets and
                storage shelves while someone nearby pays full price for a
                single weekend. QuickRent gives owners a straightforward way to
                list equipment and gives renters clear, upfront pricing.
              </p>
              <p className="mt-3 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Both sides stay in the same account, so you can switch between
                renting and listing anytime from your dashboard.
              </p>
            </Motion.div>

            <div className="grid grid-cols-1 gap-3">
              {GEAR_TYPES.map((row, idx) => {
                const Icon = row.icon;
                return (
                  <Motion.button
                    key={row.title}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      delay: idx * 0.08,
                      type: "spring",
                      stiffness: 250,
                      damping: 24,
                    }}
                    whileHover={{ x: 4 }}
                    onClick={() => navigate("rent")}
                    className="group flex items-center gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-left transition-colors hover:border-[#09090B] hover:bg-white hover:shadow-sm"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#09090B] shrink-0 transition-colors group-hover:bg-[#09090B] group-hover:text-white group-hover:border-[#09090B]">
                      <Icon size={20} strokeWidth={1.6} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading text-sm sm:text-base font-semibold text-[#09090B]">
                        {row.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B5563] mt-0.5">
                        {row.sub}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.8}
                      className="shrink-0 text-[#9CA3AF] transition-all group-hover:text-[#09090B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Motion.button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Core Principles with Sliding layoutId Spotlight */}
        <section className="bg-[#F8FAFC] border-b border-gray-200">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="text-center mb-10 sm:mb-12">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
                Built for Clarity
              </p>
              <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
                How we keep rentals dependable
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[#E5E7EB] bg-white p-2.5 sm:p-3">
              {PRINCIPLES.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activePrinciple === idx;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onMouseEnter={() => setActivePrinciple(idx)}
                    onFocus={() => setActivePrinciple(idx)}
                    onClick={() => setActivePrinciple(idx)}
                    className="relative w-full text-left rounded-lg p-5 sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]"
                  >
                    {isActive && (
                      <Motion.div
                        layoutId="about-principle-spotlight"
                        transition={{
                          type: "spring",
                          stiffness: 320,
                          damping: 28,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#09090B] shadow-lg"
                      />
                    )}

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition-colors ${
                            isActive
                              ? "border-white/20 bg-white/10 text-white"
                              : "border-[#E5E7EB] bg-[#F8FAFC] text-[#09090B]"
                          }`}
                        >
                          <Icon size={19} strokeWidth={1.6} />
                        </span>
                        <span
                          className={`text-xs font-medium tabular-nums transition-colors ${
                            isActive ? "text-white/60" : "text-[#6B7280]"
                          }`}
                        >
                          {item.num}
                        </span>
                      </div>
                      <h3
                        className={`font-heading text-base font-semibold transition-colors ${
                          isActive ? "text-white" : "text-[#09090B]"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed transition-colors ${
                          isActive ? "text-[#D4D4D8]" : "text-[#4B5563]"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Obsidian CTA */}
        <section className="bg-[#09090B] text-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <Motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-white">
                Ready to borrow or list nearby?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#A1A1AA] max-w-xl">
                Create an account in under a minute and switch between Renter
                and Lister mode anytime.
              </p>
            </Motion.div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate("rent")}
                className="px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
              >
                Browse Items
              </button>
              <button
                type="button"
                onClick={() => navigate("signup")}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#18181B] border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
              >
                Create Account
              </button>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
