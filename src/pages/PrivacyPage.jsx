export default function PrivacyPage() {
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="bg-[#09090B] text-white border-b border-gray-800">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Legal
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-white">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
            How QuickRent collects, uses, and protects your account and rental
            information.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {[
          {
            title: "1. Information we collect",
            body: "When you create an account or book a rental, we store basic profile information (name, email address, phone number, city, and account role), listing details, and booking history.",
          },
          {
            title: "2. How we use your information",
            body: "We use your information to display active product listings, coordinate confirmed local rentals between renters and owners, generate itemized receipts, and support account security.",
          },
          {
            title: "3. Sharing and visibility",
            body: "QuickRent does not sell personal data. Public listings display item information, city, and owner name. Contact details are intended to be shared only after a booking is confirmed.",
          },
          {
            title: "4. Storage and retention",
            body: "During local preview mode, data is stored in your browser storage. You can clear it anytime through browser settings or request deletion once backend services are connected by emailing support@quickrent.in.",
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
