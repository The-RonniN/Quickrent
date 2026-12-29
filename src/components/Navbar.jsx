import { useState, useEffect } from "react";
import { Menu, X, ChevronDown, User, LayoutDashboard, PlusSquare, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import quickrentLogo from "../assets/quickrent-logo.png";

export default function Navbar({ currentPage, navigate, openAuth }) {
  const { user, handleLogout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  const isHome = currentPage === "home";

  useEffect(() => {
    if (!isHome) return undefined;

    const updateNav = () => {
      const heroEl = document.getElementById("qr-hero-section");
      if (!heroEl) {
        setPastHero(window.scrollY > 400);
        return;
      }
      setPastHero(heroEl.getBoundingClientRect().bottom <= 64);
    };

    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
    };
  }, [isHome]);

  const transparent = isHome && !pastHero;

  const role = user?.role || "guest";
  const navLinks = [
    { label: "Home", page: "home" },
    { label: "Browse Items", page: "rent" },
    ...(role === "lister" ? [{ label: "List an Item", page: "list" }] : []),
    { label: "About", page: "about" },
  ];

  const handleNav = (page) => {
    navigate(page);
    setMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <header
      className={`${
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0"
      } z-50 h-16 w-full transition-colors duration-200 ${
        transparent
          ? "bg-transparent border-b border-transparent"
          : "bg-[#09090B] border-b border-white/10"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav("home")}
          aria-label="QuickRent Home"
          className="inline-flex items-center bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-md"
        >
          <img
            src={quickrentLogo}
            alt="QuickRent"
            className="h-7 sm:h-8 w-auto object-contain select-none"
          />
        </button>

        <nav
          className="hidden md:flex items-center gap-6"
          aria-label="Primary navigation"
        >
          {navLinks.map(({ label, page }) => {
            const active = currentPage === page;
            return (
              <button
                key={page}
                type="button"
                onClick={() => handleNav(page)}
                className={`py-1.5 text-sm font-medium bg-transparent border-0 border-b-2 transition-colors ${
                  active
                    ? "text-white border-white"
                    : "text-[#A1A1AA] border-transparent hover:text-white hover:border-white/50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="px-4 py-2 text-sm font-medium text-white bg-[#18181B]/80 border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="px-4 py-2 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7] transition-colors"
              >
                Sign Up
              </button>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-[#141418]/85 border border-white/15 rounded-md hover:bg-[#27272A] transition-colors"
              >
                <User size={16} strokeWidth={1.75} className="text-[#A1A1AA]" />
                <span className="max-w-[140px] truncate">{user.name}</span>
                <ChevronDown size={15} strokeWidth={1.75} className="text-[#A1A1AA]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-lg border border-white/12 bg-[#141418] shadow-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="font-heading text-sm font-semibold text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-xs font-medium text-[#A1A1AA] capitalize mt-0.5">
                      {role} account
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => handleNav("profile")}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#E4E4E7] hover:bg-white/10"
                    >
                      <LayoutDashboard size={15} strokeWidth={1.75} />
                      Dashboard
                    </button>
                    {role === "lister" && (
                      <button
                        type="button"
                        onClick={() => handleNav("list")}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[#E4E4E7] hover:bg-white/10"
                      >
                        <PlusSquare size={15} strokeWidth={1.75} />
                        List an Item
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-400 hover:bg-white/5 border-t border-white/10 mt-1"
                    >
                      <LogOut size={15} strokeWidth={1.75} />
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((m) => !m)}
          className="md:hidden inline-flex items-center justify-center p-2 text-white border border-white/15 bg-[#18181B] rounded-md hover:bg-[#27272A]"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#09090B] border-t border-white/10 px-4 py-3 space-y-1 shadow-xl">
          {navLinks.map(({ label, page }) => (
            <button
              key={page}
              type="button"
              onClick={() => handleNav(page)}
              className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                currentPage === page
                  ? "text-white bg-white/10"
                  : "text-[#A1A1AA] hover:text-white hover:bg-white/5"
              }`}
            >
              {label}
            </button>
          ))}

          <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
            {!user ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuth("login");
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-[#18181B] border border-white/15 rounded-md hover:bg-[#27272A]"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuth("signup");
                  }}
                  className="px-4 py-2.5 text-sm font-semibold text-[#09090B] bg-white rounded-md hover:bg-[#E4E4E7]"
                >
                  Sign Up
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleNav("profile")}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#141418] border border-white/15 rounded-md"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-red-400 border border-white/15 bg-[#18181B] rounded-md"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
