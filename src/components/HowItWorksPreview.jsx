import { useState } from "react";
import {
  Search,
  MapPin,
  CalendarCheck,
  Truck,
  FileText,
  CheckCircle2,
  ArrowRight,
  Package,
  Camera,
  SlidersHorizontal,
  ClipboardCheck,
  ImagePlus,
} from "lucide-react";

const FLOWS = {
  renter: {
    heading: "From finding gear to returning with a receipt.",
    subtitle:
      "Click through each step to see how QuickRent handles pricing, delivery, and digital invoices.",
    steps: [
      {
        num: "01",
        short: "Search",
        title: "Find the right item in your city",
        desc: "Filter listings by keyword, category, and city to inspect condition and upfront rates.",
        icon: Search,
      },
      {
        num: "02",
        short: "Book",
        title: "Pick dates and delivery or pickup",
        desc: "Review daily rent, delivery fee, refundable deposit, and 2% fee before paying.",
        icon: CalendarCheck,
      },
      {
        num: "03",
        short: "Return",
        title: "Use and return with a receipt",
        desc: "Coordinate handover and download your Tax Invoice and Payment Receipt anytime.",
        icon: FileText,
      },
    ],
  },
  lister: {
    heading: "From publishing gear to managing every booking.",
    subtitle:
      "List unused equipment in minutes, set your own terms, and track requests from one dashboard.",
    steps: [
      {
        num: "01",
        short: "List",
        title: "Upload photos and item details",
        desc: "Add up to four compressed photos, list included accessories, and select the condition grade.",
        icon: Camera,
      },
      {
        num: "02",
        short: "Price",
        title: "Set your daily rate and deposit",
        desc: "Stay in full control of daily rent, refundable security deposit, and availability dates.",
        icon: SlidersHorizontal,
      },
      {
        num: "03",
        short: "Manage",
        title: "Handle requests and returns",
        desc: "Approve handovers, mark rentals completed, and edit or remove listings anytime.",
        icon: ClipboardCheck,
      },
    ],
  },
};

function RenterPreview({ stepIndex }) {
  if (stepIndex === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 rounded-md border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#A1A1AA]">
          <Search size={15} className="text-white/70" />
          <span className="text-white">Mirrorless Camera</span>
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-[#71717A]">
            <MapPin size={12} />
            Pune
          </span>
        </div>

        <div className="rounded-lg border border-white/12 bg-[#09090B]/80 p-4 flex items-center gap-4">
          <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-[#A1A1AA]">
            <Package size={20} strokeWidth={1.5} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-sm font-semibold text-white">
              Sony A7 III Mirrorless Camera
            </p>
            <p className="text-xs text-[#A1A1AA] mt-0.5">Pune · Excellent</p>
            <p className="text-xs font-semibold text-white tabular-nums mt-1">
              ₹800 <span className="font-normal text-[#71717A]">/ day</span>
            </p>
          </div>
          <span className="rounded-md border border-[#166534] bg-[#052E16] px-2 py-0.5 text-[11px] font-medium text-[#86EFAC]">
            Available
          </span>
        </div>

        <p className="text-xs text-[#71717A]">
          Example preview of listing search and upfront availability.
        </p>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-md border border-white/30 bg-white/10 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Truck size={14} />
              Home Delivery
            </div>
            <p className="mt-1 text-[11px] text-[#A1A1AA] tabular-nums">
              ₹99 flat fee
            </p>
          </div>
          <div className="rounded-md border border-white/10 bg-[#09090B] p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
              <MapPin size={14} />
              Self Pickup
            </div>
            <p className="mt-1 text-[11px] text-[#71717A]">Free</p>
          </div>
        </div>

        <div className="rounded-lg border border-white/12 bg-[#09090B]/80 p-4 space-y-2.5 text-xs">
          <div className="flex justify-between text-[#A1A1AA]">
            <span>Rental (2 days × ₹800)</span>
            <span className="text-white tabular-nums">₹1,600</span>
          </div>
          <div className="flex justify-between text-[#A1A1AA]">
            <span>Home Delivery</span>
            <span className="text-white tabular-nums">₹99</span>
          </div>
          <div className="flex justify-between text-[#A1A1AA]">
            <span>Platform Fee (2%)</span>
            <span className="text-white tabular-nums">₹32</span>
          </div>
          <div className="flex justify-between text-[#A1A1AA]">
            <span>Refundable Deposit</span>
            <span className="text-white tabular-nums">₹5,000</span>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-semibold text-white">
            <span>Total Payable</span>
            <span className="tabular-nums">₹6,731</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-white/12 bg-[#09090B]/80 p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-[#86EFAC]" />
            <span className="font-heading text-sm font-semibold text-white">
              Booking Confirmed
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#A1A1AA] tabular-nums">
            QR-8F4K2A
          </span>
        </div>

        <div className="mt-4 space-y-2 text-xs text-[#A1A1AA]">
          <div className="flex justify-between">
            <span>Tax Invoice</span>
            <span className="text-white">Ready to print / PDF</span>
          </div>
          <div className="flex justify-between">
            <span>Payment Receipt</span>
            <span className="text-white">Included after invoice</span>
          </div>
          <div className="flex justify-between">
            <span>Security Deposit</span>
            <span className="text-[#86EFAC]">Refunded on return</span>
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white">
          <FileText size={13} />
          Invoice &amp; Receipt Preview
        </div>
      </div>

      <p className="text-xs text-[#71717A]">
        Download anytime from your QuickRent Dashboard after checkout.
      </p>
    </div>
  );
}

function ListerPreview({ stepIndex }) {
  if (stepIndex === 0) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-2">
          <div className="aspect-square rounded-md border border-white/30 bg-white/10 flex items-center justify-center text-white">
            <Camera size={18} strokeWidth={1.6} />
          </div>
          <div className="aspect-square rounded-md border border-white/15 bg-[#09090B] flex items-center justify-center text-[#A1A1AA]">
            <Package size={18} strokeWidth={1.5} />
          </div>
          <div className="aspect-square rounded-md border border-dashed border-white/20 bg-[#09090B]/50 flex items-center justify-center text-[#71717A]">
            <ImagePlus size={16} strokeWidth={1.5} />
          </div>
          <div className="aspect-square rounded-md border border-dashed border-white/20 bg-[#09090B]/50 flex items-center justify-center text-[#71717A]">
            <ImagePlus size={16} strokeWidth={1.5} />
          </div>
        </div>

        <div className="rounded-lg border border-white/12 bg-[#09090B]/80 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Listing title</span>
            <span className="font-medium text-white">Sony A7 III Kit</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Condition</span>
            <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white">
              Excellent
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#71717A]">Compression</span>
            <span className="text-[#86EFAC]">Auto-optimized</span>
          </div>
        </div>

        <p className="text-xs text-[#71717A]">
          Photos are automatically compressed for fast mobile loading.
        </p>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/15 bg-[#09090B]/80 p-4">
            <span className="block text-[11px] uppercase tracking-wider text-[#71717A]">
              Daily Rate
            </span>
            <span className="mt-1 block font-heading text-xl font-semibold text-white tabular-nums">
              ₹800
            </span>
            <span className="text-[11px] text-[#A1A1AA]">per day</span>
          </div>
          <div className="rounded-lg border border-white/15 bg-[#09090B]/80 p-4">
            <span className="block text-[11px] uppercase tracking-wider text-[#71717A]">
              Deposit
            </span>
            <span className="mt-1 block font-heading text-xl font-semibold text-white tabular-nums">
              ₹5,000
            </span>
            <span className="text-[11px] text-[#A1A1AA]">refundable</span>
          </div>
        </div>

        <div className="rounded-lg border border-white/12 bg-[#09090B]/80 p-4 space-y-2 text-xs">
          <div className="flex justify-between text-[#A1A1AA]">
            <span>City</span>
            <span className="text-white">Pune</span>
          </div>
          <div className="flex justify-between text-[#A1A1AA]">
            <span>Listing control</span>
            <span className="text-white">Edit or delete anytime</span>
          </div>
          <div className="flex justify-between text-[#A1A1AA]">
            <span>Availability</span>
            <span className="text-[#86EFAC]">Auto-restores on return</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-white/12 bg-[#09090B]/80 p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="font-heading text-sm font-semibold text-white">
              Sony A7 III Mirrorless Camera
            </p>
            <p className="text-[11px] text-[#A1A1AA] mt-0.5 tabular-nums">
              2 days · Rental amount ₹1,600
            </p>
          </div>
          <span className="rounded-md border border-[#166534] bg-[#052E16] px-2 py-0.5 text-[11px] font-medium text-[#86EFAC]">
            Active
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#09090B]">
            <CheckCircle2 size={13} />
            Mark Completed
          </span>
          <span className="inline-flex items-center rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#A1A1AA]">
            Cancel
          </span>
        </div>
      </div>

      <p className="text-xs text-[#71717A]">
        Marking a booking completed automatically makes your item available again.
      </p>
    </div>
  );
}

export default function HowItWorksPreview({ navigate, user }) {
  const [mode, setMode] = useState("renter");
  const [activeStep, setActiveStep] = useState(0);

  const flow = FLOWS[mode];
  const isLister = mode === "lister";
  const currentStep = flow.steps[activeStep];

  const handleMode = (nextMode) => {
    setMode(nextMode);
    setActiveStep(0);
  };

  return (
    <section className="relative overflow-hidden bg-[#09090B] text-white border-b border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(50% 55% at 20% 25%, rgba(255,255,255,0.06) 0%, transparent 70%), radial-gradient(45% 50% at 85% 80%, rgba(161,161,170,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div>
            {/* Sliding Renter / Lister Toggle */}
            <div
              role="tablist"
              aria-label="How QuickRent works"
              className="relative inline-grid grid-cols-2 rounded-md border border-white/15 bg-[#141418] p-1 mb-6"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-[4px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isLister ? "bg-[#FACC15]" : "bg-white"
                }`}
                style={{
                  transform: isLister ? "translateX(100%)" : "translateX(0)",
                }}
              />
              <button
                type="button"
                role="tab"
                aria-selected={!isLister}
                onClick={() => handleMode("renter")}
                className={`relative z-10 px-5 py-2 text-xs sm:text-sm font-semibold rounded-[4px] transition-colors duration-200 ${
                  !isLister ? "text-[#09090B]" : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                For Renters
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isLister}
                onClick={() => handleMode("lister")}
                className={`relative z-10 px-5 py-2 text-xs sm:text-sm font-semibold rounded-[4px] transition-colors duration-200 ${
                  isLister ? "text-[#09090B]" : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                For Listers
              </button>
            </div>

            <div key={mode} className="qr-spotlight-enter">
              <h2 className="font-heading text-2xl sm:text-4xl font-semibold text-white leading-tight">
                {flow.heading}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#A1A1AA] leading-relaxed max-w-lg">
                {flow.subtitle}
              </p>

              {/* Step Selector Tabs */}
              <div className="mt-7 space-y-2">
                {flow.steps.map((step, idx) => {
                  const IconComponent = step.icon;
                  const active = activeStep === idx;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`group flex w-full items-start gap-3.5 rounded-lg border px-4 py-3.5 text-left transition-all duration-200 ${
                        active
                          ? "border-white/30 bg-[#141418]"
                          : "border-transparent bg-transparent hover:border-white/10 hover:bg-white/[0.03]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          active
                            ? "border-white bg-white text-[#09090B]"
                            : "border-white/15 bg-white/5 text-[#A1A1AA] group-hover:text-white"
                        }`}
                      >
                        <IconComponent size={15} strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#71717A] tabular-nums">
                            {step.num}
                          </span>
                          <span
                            className={`font-heading text-sm sm:text-base font-semibold transition-colors ${
                              active
                                ? "text-white"
                                : "text-[#A1A1AA] group-hover:text-white"
                            }`}
                          >
                            {step.title}
                          </span>
                        </div>
                        {active && (
                          <p className="mt-1 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                            {step.desc}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("rent")}
                className="group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-all active:scale-[0.98]"
              >
                <span>Browse Items</span>
                <ArrowRight
                  size={15}
                  strokeWidth={2}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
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

          {/* Interactive Mockup Preview Panel */}
          <div className="rounded-lg border border-white/12 bg-[#141418] p-6 sm:p-7 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-[2px] bg-white/10" />
                <span className="ml-2 text-xs font-medium text-[#A1A1AA]">
                  {isLister ? "Lister" : "Renter"} · Step {currentStep.num} ·{" "}
                  {currentStep.short}
                </span>
              </div>
              <div className="flex gap-1">
                {flow.steps.map((s, idx) => (
                  <button
                    key={s.num}
                    type="button"
                    aria-label={`View step ${s.num}`}
                    onClick={() => setActiveStep(idx)}
                    className={`h-1.5 rounded-[2px] transition-all duration-300 ${
                      idx === activeStep
                        ? "w-6 bg-white"
                        : "w-2 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div key={`${mode}-${activeStep}`} className="qr-spotlight-enter">
              {isLister ? (
                <ListerPreview stepIndex={activeStep} />
              ) : (
                <RenterPreview stepIndex={activeStep} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
