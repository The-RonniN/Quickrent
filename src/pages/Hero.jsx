import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Camera,
  Bike,
  Speaker,
  Tent,
  Wrench,
  Sofa,
} from "lucide-react";
import { useApp, useAuth } from "../context/AuthContext";
import GhostFibers from "../components/backgrounds/GhostFibers";
import CategoryShowcase from "../components/CategoryShowcase";
import HowItWorksPreview from "../components/HowItWorksPreview";
import ValueStrip from "../components/ValueStrip";
import AvailableShowcase from "../components/AvailableShowcase";
import FaqChatBubbles from "../components/FaqChatBubbles";
import RentersOwnersCurtain from "../components/RentersOwnersCurtain";

const CATEGORIES = [
  { name: "Electronics", icon: Camera },
  { name: "Vehicles", icon: Bike },
  { name: "Party & Events", icon: Speaker },
  { name: "Sports & Outdoor", icon: Tent },
  { name: "Tools & Equipment", icon: Wrench },
  { name: "Furniture & Appliances", icon: Sofa },
];

export default function Hero({ navigate }) {
  const { items } = useApp();
  const { user } = useAuth();
  const routerNavigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");

  const cities = Array.from(
    new Set(items.map((item) => item.city).filter(Boolean)),
  ).sort();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    const qs = params.toString();
    routerNavigate(qs ? `/rent?${qs}` : "/rent");
  };

  return (
    <div className="w-full bg-white text-[#09090B]">
      {/* 1. Dark Obsidian Hero + GhostFibers */}
      <section
        id="qr-hero-section"
        className="relative overflow-hidden bg-[#09090B] text-white min-h-[100svh] flex items-center"
      >
        <GhostFibers speed={0.8} opacity={0.9} intro={false} />

        <div className="relative z-10 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-20 sm:pt-32 sm:pb-24">
          <div className="max-w-4xl">
            <h1 className="font-heading text-4xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-tight leading-[1.03] text-white">
              TAP. RENT.
              <br />
              <span className="text-[#A1A1AA]">MOVE.</span> NOW!
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-2xl">
              Borrow anything from anyone around you. Cameras, bikes, tools, and
              event gear at clear daily rates.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-10 rounded-lg bg-[#141418]/90 backdrop-blur-md border border-white/15 p-2 shadow-2xl max-w-5xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_auto] gap-2">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-md border border-white/12 bg-[#09090B]/60 focus-within:border-white/40">
                <Search
                  size={18}
                  strokeWidth={1.75}
                  className="text-[#A1A1AA] shrink-0"
                />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="What do you need?"
                  aria-label="Search keyword"
                  className="w-full bg-transparent text-sm text-white placeholder:text-[#71717A] outline-none"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-2.5 rounded-md border border-white/12 bg-[#09090B]/60 focus-within:border-white/40">
                <MapPin
                  size={18}
                  strokeWidth={1.75}
                  className="text-[#A1A1AA] shrink-0"
                />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  aria-label="Location"
                  className="w-full bg-transparent text-sm text-white outline-none"
                >
                  <option value="" className="bg-[#141418] text-white">
                    Location (All cities)
                  </option>
                  {cities.map((c) => (
                    <option
                      key={c}
                      value={c}
                      className="bg-[#141418] text-white"
                    >
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center px-3 py-2.5 rounded-md border border-white/12 bg-[#09090B]/60 focus-within:border-white/40">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Category"
                  className="w-full bg-transparent text-sm text-white outline-none"
                >
                  <option value="" className="bg-[#141418] text-white">
                    All Categories
                  </option>
                  {CATEGORIES.map((cat) => (
                    <option
                      key={cat.name}
                      value={cat.name}
                      className="bg-[#141418] text-white"
                    >
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors shrink-0"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. 3-Column Value Strip (Sliding layoutId Spotlight) */}
      <ValueStrip />

      {/* 3. Available Near You (Interactive Card Stack) */}
      <AvailableShowcase items={items} navigate={navigate} />

      {/* 4. Browse by Category (Interactive Toggle + Spotlight) */}
      <CategoryShowcase items={items} />

      {/* 5. Dark Obsidian How It Works (Renter & Lister Interactive Preview) */}
      <HowItWorksPreview navigate={navigate} user={user} />

      {/* 6. For Renters & For Item Owners (Interactive Hover-Split Curtain) */}
      <RentersOwnersCurtain navigate={navigate} user={user} />

      {/* 7. FAQ Chat Bubbles */}
      <FaqChatBubbles />
    </div>
  );
}
