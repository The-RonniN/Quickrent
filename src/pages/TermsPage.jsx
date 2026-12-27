export default function TermsPage() {
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="bg-[#09090B] text-white border-b border-gray-800">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Legal
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-white">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
            Standard rules for renting and listing products on QuickRent.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {[
          {
            title: "1. Accounts and eligibility",
            body: "Accounts must represent real individuals using accurate contact information. You are responsible for keeping your password confidential and for activity under your account.",
          },
          {
            title: "2. Listings and condition accuracy",
            body: "Item owners must accurately describe each product, its working condition, included accessories, daily rental rate, and refundable security deposit.",
          },
          {
            title: "3. Bookings, deposits, and returns",
            body: "Renters agree to pick up and return items within the confirmed rental dates in the same working condition. Security deposits cover late returns, missing accessories, or accidental damage.",
          },
          {
            title: "4. Platform conduct and disputes",
            body: "Fraudulent listings, misrepresentation, or abusive behavior may result in account suspension. For booking disputes, email support@quickrent.in with your receipt ID.",
          },
        ].map((section) => (
          <section
            key={section.title}
            className="rounded-lg border border-[#E5E7EB] bg-white p-6"
          >
            <h2 className="font-heading text-lg font-semibold text-[#111827]">
              {section.title}
            </h2>
            <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
