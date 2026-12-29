import { useState } from "react";
import { motion as Motion, AnimatePresence, MotionConfig } from "motion/react";
import { MessageSquare, ChevronDown, Mail } from "lucide-react";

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

export default function FaqChatBubbles() {
  const [openIndices, setOpenIndices] = useState([0, 1]);

  const toggleIndex = (idx) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="bg-[#F8FAFC] border-b border-gray-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-8 sm:mb-10 text-center">
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Frequently asked questions
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#4B5563]">
              Tap any question bubble to reveal the answer.
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white shadow-xs overflow-hidden">
            {/* Chat Thread Header */}
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#09090B] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/10">
                  <MessageSquare size={15} strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold leading-none">
                    QuickRent Help
                  </p>
                  <p className="mt-1 text-[11px] text-[#A1A1AA]">
                    {openIndices.length} of {FAQS.length} answers expanded
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenIndices(
                    openIndices.length === FAQS.length
                      ? [0]
                      : FAQS.map((_, i) => i),
                  )
                }
                className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15 transition-colors"
              >
                {openIndices.length === FAQS.length ? "Collapse all" : "Expand all"}
              </button>
            </div>

            {/* Chat Bubbles Body */}
            <div className="bg-[#F8FAFC] px-4 sm:px-6 py-6 space-y-5">
              {FAQS.map((faq, idx) => {
                const isOpen = openIndices.includes(idx);

                return (
                  <Motion.div
                    key={faq.q}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      delay: idx * 0.05,
                      type: "spring",
                      stiffness: 260,
                      damping: 26,
                    }}
                    className="space-y-2.5"
                  >
                    {/* Right-aligned Question Bubble */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleIndex(idx)}
                        className="group flex max-w-[92%] sm:max-w-[78%] items-center gap-3 rounded-lg rounded-br-sm bg-[#09090B] px-4 py-3 text-left text-sm font-medium text-white shadow-xs transition-all hover:bg-[#27272A] active:scale-[0.99]"
                      >
                        <span className="leading-snug">{faq.q}</span>
                        <ChevronDown
                          size={16}
                          strokeWidth={1.85}
                          className={`shrink-0 text-white/70 transition-transform duration-250 ${
                            isOpen ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {/* Left-aligned Answer Bubble */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <Motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                          className="flex items-start gap-2.5 justify-start"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E5E7EB] bg-white font-heading text-xs font-bold text-[#09090B]"
                          >
                            Q
                          </span>
                          <div className="max-w-[90%] sm:max-w-[78%] rounded-lg rounded-bl-sm border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#374151] leading-relaxed shadow-xs">
                            {faq.a}
                          </div>
                        </Motion.div>
                      )}
                    </AnimatePresence>
                  </Motion.div>
                );
              })}
            </div>

            {/* Footer Contact Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#E5E7EB] bg-white px-5 py-3.5 text-xs text-[#6B7280]">
              <span>Still have a question about a rental or listing?</span>
              <a
                href="mailto:support@quickrent.in"
                className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:text-[#4B5563] transition-colors"
              >
                <Mail size={13} strokeWidth={1.85} />
                support@quickrent.in
              </a>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
