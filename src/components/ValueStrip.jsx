import { useState } from "react";
import { motion as Motion, MotionConfig } from "motion/react";
import { ReceiptText, ShieldCheck, LockKeyhole } from "lucide-react";

const VALUE_PROPS = [
  {
    num: "01",
    icon: ReceiptText,
    title: "Transparent Daily Rates",
    desc: "Every listing clearly shows daily rent, refundable security deposit, and the 2% service fee before you book.",
  },
  {
    num: "02",
    icon: ShieldCheck,
    title: "Verified Local Listings",
    desc: "Each product includes condition grading, clear city location, and availability status from local owners.",
  },
  {
    num: "03",
    icon: LockKeyhole,
    title: "Secure Razorpay Checkout",
    desc: "Confirm dates, review delivery or pickup details, and generate itemized digital invoices from your dashboard.",
  },
];

export default function ValueStrip() {
  const [active, setActive] = useState(0);

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Why QuickRent"
        className="bg-white border-b border-gray-200"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3 lg:gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-2 sm:p-3">
            {VALUE_PROPS.map((item, idx) => {
              const IconComponent = item.icon;
              const isActive = active === idx;

              return (
                <button
                  key={item.num}
                  type="button"
                  onMouseEnter={() => setActive(idx)}
                  onFocus={() => setActive(idx)}
                  onClick={() => setActive(idx)}
                  aria-pressed={isActive}
                  className="relative w-full text-left rounded-lg p-5 sm:p-6 lg:p-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B]"
                >
                  {isActive && (
                    <Motion.div
                      layoutId="value-strip-spotlight"
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 28,
                      }}
                      className="absolute inset-0 rounded-lg bg-[#09090B] shadow-lg"
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4 sm:mb-5">
                      <span
                        className={`inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-md border transition-colors duration-200 ${
                          isActive
                            ? "border-white/20 bg-white/10 text-white"
                            : "border-[#E5E7EB] bg-white text-[#09090B]"
                        }`}
                      >
                        <IconComponent size={20} strokeWidth={1.5} />
                      </span>
                      <span
                        className={`font-heading text-xs font-medium tracking-wider tabular-nums transition-colors duration-200 ${
                          isActive ? "text-white/60" : "text-[#6B7280]"
                        }`}
                      >
                        {item.num}
                      </span>
                    </div>

                    <h2
                      className={`font-heading text-base sm:text-lg font-semibold transition-colors duration-200 ${
                        isActive ? "text-white" : "text-[#09090B]"
                      }`}
                    >
                      {item.title}
                    </h2>
                    <p
                      className={`mt-1.5 sm:mt-2 text-sm leading-relaxed transition-colors duration-200 ${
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
    </MotionConfig>
  );
}
