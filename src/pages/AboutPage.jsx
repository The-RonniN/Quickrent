import { Camera, Wrench, Tent, ShieldCheck, ReceiptText, MapPin, Package } from "lucide-react";

export default function AboutPage({ navigate }) {
  return (
    <div className="min-h-screen w-full bg-white text-[#09090B]">
      {/* Dark Obsidian Header */}
      <section className="bg-[#09090B] text-white border-b border-white/10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A1A1AA]">
            About QuickRent
          </p>
          <h1 className="mt-3 font-heading text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-tight">
            Rent what you need. Share what sits idle.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#A1A1AA] leading-relaxed">
            QuickRent connects people across cities to borrow cameras, tools,
            vehicles, outdoor gear, and event equipment at clear daily rates.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate("rent")}
              className="px-6 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
            >
              Browse Items
            </button>
            <button
              type="button"
              onClick={() => navigate("list")}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#18181B] border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
            >
              List an Item
            </button>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
              Our Mission
            </p>
            <h2 className="mt-2 font-heading text-2xl sm:text-3xl font-semibold text-[#09090B]">
              Practical local access without buying everything
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              Useful gear spends most of its life sitting in closets and storage
              shelves while someone nearby pays full price for a single weekend.
              QuickRent gives owners a straightforward way to list equipment and
              gives renters clear, upfront pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {[
              { icon: Camera, title: "Cameras & Electronics", sub: "DSLRs, mirrorless kits, laptops, and audio gear" },
              { icon: Wrench, title: "Tools & Equipment", sub: "Power drills, ladders, and project tools" },
              { icon: Tent, title: "Outdoor & Event Gear", sub: "Camping tents, sound setups, and lighting rigs" },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.title}
                  className="flex items-start gap-4 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#09090B] shrink-0">
                    <Icon size={20} strokeWidth={1.5} />
                  </span>
                  <div>
                    <h3 className="font-heading text-sm font-semibold text-[#09090B]">
                      {row.title}
                    </h3>
                    <p className="text-xs text-[#4B5563] mt-0.5">{row.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="bg-[#F8FAFC] border-b border-gray-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#09090B] text-center mb-10">
            How we keep rentals dependable
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: ReceiptText, title: "Upfront Pricing", desc: "Daily rate, delivery fee, 2% fee, and refundable deposit are always shown before booking." },
              { icon: ShieldCheck, title: "Condition Grading", desc: "Owners state exact working condition and included accessories on every listing." },
              { icon: MapPin, title: "Local Handover", desc: "Choose home delivery or self pickup within your city with clear scheduling." },
              { icon: Package, title: "Itemized Receipts", desc: "Every confirmed booking generates a printable Tax Invoice and Payment Receipt." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#E5E7EB] bg-white p-6"
                >
                  <Icon size={22} strokeWidth={1.5} className="text-[#09090B] mb-4" />
                  <h3 className="font-heading text-base font-semibold text-[#09090B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
