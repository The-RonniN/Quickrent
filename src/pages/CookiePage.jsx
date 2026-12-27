export default function CookiePage() {
  return (
    <div className="min-h-screen w-full bg-[#F8FAFC]">
      <div className="bg-[#09090B] text-white border-b border-gray-800">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Legal
          </p>
          <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-semibold text-white">
            Cookie Policy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
            How QuickRent uses essential cookies and browser storage.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {[
          {
            title: "1. Essential storage",
            body: "We use browser storage to keep your login session active, save your wishlist, and preserve draft booking details between page refreshes.",
          },
          {
            title: "2. Preferences",
            body: "When you select Remember me during login, your session persists across browser restarts in localStorage. Otherwise it stays in sessionStorage until the tab closes.",
          },
          {
            title: "3. Managing cookies and site data",
            body: "You can clear stored cookies and local storage anytime through your browser privacy settings. Disabling storage may sign you out and reset saved wishlist items.",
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
