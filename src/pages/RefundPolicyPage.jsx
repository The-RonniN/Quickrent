import {
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldAlert,
  Scale,
  Mail,
} from "lucide-react";

const FLOW_STEPS = [
  "Book",
  "Handover Check",
  "Return",
  "Deposit Back",
];

const CANCELLATION_ROWS = [
  {
    timing: "24+ hours before start date",
    rental: "100% refunded",
    delivery: "100% refunded (if not dispatched)",
    deposit: "100% refunded",
    extra: "Platform fee (2%) refunded",
  },
  {
    timing: "Less than 24 hours before start",
    rental: "50% refunded",
    delivery: "Refunded only if not dispatched",
    deposit: "100% refunded",
    extra: "Partial fee applied",
  },
  {
    timing: "After handover / pickup",
    rental: "Non-refundable (early return optional)",
    delivery: "Non-refundable",
    deposit: "100% refunded post inspection",
    extra: "Checked on return",
  },
  {
    timing: "Cancelled by Owner",
    rental: "100% refunded",
    delivery: "100% refunded",
    deposit: "100% refunded",
    extra: "Platform fee refunded; repeat cancels lead to listing demotion or suspension",
  },
  {
    timing: "Defective or Not-as-Described",
    rental: "100% refunded",
    delivery: "100% refunded",
    deposit: "100% refunded",
    extra: "Report within 2 to 4 hours of handover with photo/video proof",
  },
];

const PROHIBITED_ITEMS = [
  "Weapons, ammunition, or sharp items intended as weapons",
  "Illegal substances, narcotics, or unlawful equipment",
  "Hazardous, toxic, or flammable chemicals and explosives",
  "Stolen property or items without verified ownership",
  "Hazardous medical devices or regulated pharmaceuticals",
  "Counterfeit goods or pirated media/hardware",
  "Items requiring special government licenses without valid verification",
];

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      {/* Dark Header Band */}
      <div className="bg-[#09090B] text-white border-b border-gray-800">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Legal
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-white">
            Refund, Return, Cancellation &amp; Damage Policy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
            Clear rules covering cancellations, late returns, security deposits,
            damage checks, and dispute resolution on QuickRent.
          </p>
          <p className="mt-4 text-xs text-[#A1A1AA]">
            Last updated: 30 Dec 2026
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {/* 1. Quick Summary (TL;DR) */}
        <section className="rounded-lg border border-[#09090B]/15 bg-white p-6">
          <h2 className="font-heading text-lg font-semibold text-[#111827]">
            Quick Summary
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#374151]">
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-[#15803D] shrink-0 mt-0.5" />
              <span>Cancel 24+ hours before the start date for a full refund (rental, platform fee, deposit, and un-dispatched delivery).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-[#15803D] shrink-0 mt-0.5" />
              <span>Security deposits are refunded within 24 to 48 hours after clean return, and auto-released after 48 hours if no issue is reported.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-[#15803D] shrink-0 mt-0.5" />
              <span>Normal wear costs ₹0. Approved refunds are sent back via UPI, bank transfer, or original payment method.</span>
            </li>
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-xs sm:text-sm font-medium text-[#09090B]">
            {FLOW_STEPS.map((step, idx) => (
              <span key={step} className="inline-flex items-center gap-2">
                <span>{step}</span>
                {idx < FLOW_STEPS.length - 1 && (
                  <ArrowRight size={14} className="text-[#6B7280]" />
                )}
              </span>
            ))}
          </div>
        </section>

        {/* 2. Cancellation & Refund Schedule */}
        <section className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <h2 className="font-heading text-lg font-semibold text-[#111827]">
            1. Cancellation &amp; Refund Schedule
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Refunds depend on when the booking is cancelled relative to the
            confirmed rental start date.
          </p>

          <div className="mt-4 overflow-x-auto rounded-md border border-[#E5E7EB]">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#111827]">
                  <th className="px-4 py-3 font-semibold">Scenario</th>
                  <th className="px-3 py-3 font-semibold">Rental Fee</th>
                  <th className="px-3 py-3 font-semibold">Delivery Fee</th>
                  <th className="px-3 py-3 font-semibold">Security Deposit</th>
                  <th className="px-3 py-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[#4B5563]">
                {CANCELLATION_ROWS.map((row) => (
                  <tr key={row.timing} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-medium text-[#111827]">
                      {row.timing}
                    </td>
                    <td className="px-3 py-3">{row.rental}</td>
                    <td className="px-3 py-3">{row.delivery}</td>
                    <td className="px-3 py-3">{row.deposit}</td>
                    <td className="px-3 py-3 text-xs">{row.extra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Refund Initiation & Settlement Timeline */}
        <section className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <div className="flex items-start gap-3">
            <Clock size={20} strokeWidth={1.7} className="text-[#09090B] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#111827]">
                2. Refund Initiation &amp; Settlement Timeline
              </h2>
              <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                Refunds follow a two-step timeline:
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-[#4B5563] list-disc pl-5">
                <li>
                  <strong className="text-[#111827]">Initiation (24 to 48 hours):</strong>{" "}
                  QuickRent initiates approved refunds after cancellation approval or return inspection.
                </li>
                <li>
                  <strong className="text-[#111827]">Settlement (5 to 7 business days):</strong>{" "}
                  Your UPI app, bank, or card issuer credits the amount back to the original payment method (or a verified UPI ID / bank account).
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Return, Grace Period, Extensions & No-Shows */}
        <section className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <h2 className="font-heading text-lg font-semibold text-[#111827]">
            3. Return, Grace Period, Extensions &amp; No-Shows
          </h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#4B5563]">
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <h3 className="font-heading font-semibold text-[#111827]">Handover Checklist</h3>
              <p className="mt-1 leading-relaxed">
                Both renter and owner should verify working condition and included accessories at handover. Taking 2 to 3 timestamped photos is strongly recommended.
              </p>
            </div>
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <h3 className="font-heading font-semibold text-[#111827]">Return Grace Period &amp; Late Fee</h3>
              <p className="mt-1 leading-relaxed">
                A 2-hour grace period applies past the agreed return slot at ₹0 penalty. After that, overdue returns are charged at 1x the daily rental rate per overdue day.
              </p>
            </div>
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <h3 className="font-heading font-semibold text-[#111827]">Rental Extensions</h3>
              <p className="mt-1 leading-relaxed">
                Renters may request an extension before the return slot ends. Extensions depend on owner approval and item availability.
              </p>
            </div>
            <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
              <h3 className="font-heading font-semibold text-[#111827]">No-Shows</h3>
              <p className="mt-1 leading-relaxed">
                A renter no-show after a 30 to 60 minute wait window is treated as a less-than-24-hour cancellation. An owner no-show results in a 100% refund to the renter plus an account strike.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Security Deposit, Auto-Release, Wear vs Damage & Liability */}
        <section className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <div className="flex items-start gap-3">
            <ShieldAlert size={20} strokeWidth={1.7} className="text-[#09090B] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#111827]">
                4. Security Deposit, Wear vs. Damage &amp; Theft Liability
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#4B5563] leading-relaxed list-disc pl-5">
                <li>
                  <strong className="text-[#111827]">Deposit Release &amp; 48-Hour Auto-Release:</strong>{" "}
                  Refunded within 24 to 48 hours after the owner marks the rental completed. If the owner does not report damage within 48 hours of return, the deposit is automatically released in full.
                </li>
                <li>
                  <strong className="text-[#111827]">Normal Wear &amp; Tear:</strong>{" "}
                  Light dust or minor surface scuffs from ordinary use incur ₹0 deduction.
                </li>
                <li>
                  <strong className="text-[#111827]">Missing Accessories or Functional Damage:</strong>{" "}
                  Actual repair or replacement costs are deducted from the security deposit based on written estimates supported by clear photo proof.
                </li>
                <li>
                  <strong className="text-[#111827]">Severe Damage, Loss, or Non-Return:</strong>{" "}
                  Retaining the security deposit does not waive renter liability for remaining repair or fair market replacement costs. Items unreturned 7+ days past the due date without communication are treated as non-return or theft and may be escalated legally using booking and verification records.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 6. Prohibited Items */}
        <section className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <h2 className="font-heading text-lg font-semibold text-[#111827]">
            5. Prohibited Items
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            The following items may not be listed, rented, or exchanged through QuickRent:
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-[#4B5563] list-disc pl-5">
            {PROHIBITED_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* 7. Dispute Resolution & Grievance Officer */}
        <section className="rounded-lg border border-[#E5E7EB] bg-white p-6">
          <div className="flex items-start gap-3">
            <Scale size={20} strokeWidth={1.7} className="text-[#09090B] shrink-0 mt-0.5" />
            <div className="w-full">
              <h2 className="font-heading text-lg font-semibold text-[#111827]">
                6. Dispute Resolution &amp; Grievance Officer
              </h2>
              <ol className="mt-3 space-y-1.5 text-sm text-[#4B5563] list-decimal pl-5 leading-relaxed">
                <li>Renter and owner first review handover and return photos together to resolve minor issues directly.</li>
                <li>If unresolved within 24 hours, email <strong>support@quickrent.in</strong> with your Order ID (for example, <strong>QR-XXXXXX</strong>), clear photos, and a brief summary.</li>
                <li>While a dispute is under review, the security deposit remains on hold until a fair resolution is reached.</li>
              </ol>

              <div className="mt-5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-sm text-[#374151]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-2">
                  Grievance Officer (India E-Commerce Rules, 2020)
                </p>
                <div className="space-y-1">
                  <p>
                    <strong className="text-[#111827]">Name:</strong> []
                  </p>
                  <p className="inline-flex items-center gap-1.5">
                    <Mail size={14} className="text-[#6B7280]" />
                    <strong className="text-[#111827]">Email:</strong>{" "}
                    <a
                      href="mailto:support@quickrent.in"
                      className="text-[#09090B] underline hover:text-[#4B5563]"
                    >
                      support@quickrent.in
                    </a>
                  </p>
                  <p>
                    <strong className="text-[#111827]">Location:</strong> Pune, Maharashtra, India
                  </p>
                  <p className="text-xs text-[#6B7280] pt-1">
                    Complaints are acknowledged within 48 hours and resolved within 30 days.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
