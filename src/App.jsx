import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { AuthContext, AppContext } from "./context/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import Hero from "./pages/Hero";
import Footer from "./components/footer";
import { PageSkeleton } from "./components/Skeletons";

const RentPage = lazy(() => import("./pages/RentPage"));
const ItemDetailPage = lazy(() => import("./pages/ItemDetailPage"));
const ListPage = lazy(() => import("./pages/ListPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const CookiePage = lazy(() => import("./pages/CookiePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const ForgotPassword = lazy(() => import("./components/ForgotPassword"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const PAGE_TO_PATH = {
  home: "/",
  rent: "/rent",
  list: "/list",
  about: "/about",
  privacy: "/privacy-policy",
  terms: "/terms",
  cookie: "/cookie",
  profile: "/profile",
  login: "/login",
  signup: "/signup",
  forgot: "/forgot-password",
};

const PATH_TO_PAGE = {
  "/": "home",
  "/rent": "rent",
  "/list": "list",
  "/about": "about",
  "/privacy": "privacy",
  "/privacy-policy": "privacy",
  "/terms": "terms",
  "/cookie": "cookie",
  "/profile": "profile",
  "/login": "login",
  "/signup": "signup",
  "/forgot-password": "forgot",
};

function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function readStoredUser() {
  try {
    const localRaw = localStorage.getItem("qr_user");
    if (localRaw) return JSON.parse(localRaw);
    const sessionRaw = sessionStorage.getItem("qr_user");
    if (sessionRaw) return JSON.parse(sessionRaw);
    return null;
  } catch {
    return null;
  }
}

function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors so the UI never crashes
  }
}

function getDemoItems() {
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      title: "Sony A7 III Mirrorless Camera",
      category: "Electronics",
      price: 800,
      deposit: 5000,
      city: "Pune",
      condition: "Excellent",
      description:
        "Full-frame mirrorless camera with 28-70mm kit lens, 2 batteries, and carry bag. Ideal for events, weddings, and travel shoots.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Rahul Sharma",
      createdAt: now,
      rentCount: 24,
      rating: "4.8",
    },
    {
      id: 2,
      title: "Royal Enfield Classic 350",
      category: "Vehicles",
      price: 600,
      deposit: 3000,
      city: "Mumbai",
      condition: "Good",
      description:
        "Well-maintained Classic 350 for city rides and weekend getaways. Two helmets included. Fuel not included.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Priya Nair",
      createdAt: now,
      rentCount: 18,
      rating: "4.6",
    },
    {
      id: 3,
      title: "Pro DJ Sound & Lighting Setup",
      category: "Party & Events",
      price: 1500,
      deposit: 8000,
      city: "Pune",
      condition: "Excellent",
      description:
        "Complete party rig with 2 powered speakers, mixer, wireless mic, and LED uplights. Ready for house parties or small events.",
      isAvailable: false,
      rentedTill: "2026-12-31",
      ownerId: 0,
      ownerName: "Aryan Mehta",
      createdAt: now,
      rentCount: 31,
      rating: "4.9",
    },
    {
      id: 4,
      title: "6-Person Waterproof Camping Tent",
      category: "Sports & Outdoor",
      price: 400,
      deposit: 2000,
      city: "Nashik",
      condition: "Good",
      description:
        "Spacious dome tent with rainfly, groundsheet, and stakes. Great for treks, lakeside camping, and family trips.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Sneha Patil",
      createdAt: now,
      rentCount: 15,
      rating: "4.5",
    },
    {
      id: 5,
      title: "18V Cordless Power Drill Kit",
      category: "Tools & Equipment",
      price: 200,
      deposit: 1000,
      city: "Pune",
      condition: "Good",
      description:
        "Heavy-duty cordless drill with 30-piece bit set, charger, and hard case. Perfect for DIY projects and home repairs.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Vikram Singh",
      createdAt: now,
      rentCount: 9,
      rating: "4.3",
    },
    {
      id: 6,
      title: 'MacBook Pro 14" (M3 Pro)',
      category: "Electronics",
      price: 1200,
      deposit: 10000,
      city: "Bangalore",
      condition: "Excellent",
      description:
        "18GB RAM, 512GB SSD, MagSafe charger included. Great for short-term developer, design, or video-editing gigs.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Ananya Rao",
      createdAt: now,
      rentCount: 20,
      rating: "4.7",
    },
    {
      id: 7,
      title: "Modern 5-Seater Sofa Set",
      category: "Furniture & Appliances",
      price: 500,
      deposit: 4000,
      city: "Pune",
      condition: "Good",
      description:
        "Comfortable 3+1+1 fabric sofa set ideal for short-term furnished apartments, staging, or hosting guests.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Rahul Sharma",
      createdAt: now,
      rentCount: 7,
      rating: "4.2",
    },
    {
      id: 8,
      title: "GoPro Hero 12 Creator Bundle",
      category: "Electronics",
      price: 500,
      deposit: 3000,
      city: "Goa",
      condition: "Excellent",
      description:
        "Waterproof 5.3K action camera with chest mount, floating grip, extra battery, and 128GB microSD card.",
      isAvailable: true,
      rentedTill: null,
      ownerId: 0,
      ownerName: "Priya Nair",
      createdAt: now,
      rentCount: 28,
      rating: "4.9",
    },
  ];
}

export default function App() {
  const routerNavigate = useNavigate();
  const location = useLocation();
  const currentPage =
    PATH_TO_PAGE[location.pathname] ||
    (location.pathname.startsWith("/items/") ? "rent" : "not-found");
  const isAuthRoute =
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/forgot-password";

  const [selectedItem, setSelectedItem] = useState(null);
  const [user, setUser] = useState(() => readStoredUser());
  const [items, setItems] = useState(() => {
    const saved = safeReadStorage("qr_items", []);
    return Array.isArray(saved) && saved.length > 0 ? saved : getDemoItems();
  });
  const [rentals, setRentals] = useState(() =>
    safeReadStorage("qr_rentals", [])
  );
  const [wishlist, setWishlist] = useState(() =>
    safeReadStorage("qr_wishlist", [])
  );

  useEffect(() => {
    safeWriteStorage("qr_items", items);
  }, [items]);

  useEffect(() => {
    safeWriteStorage("qr_rentals", rentals);
  }, [rentals]);

  useEffect(() => {
    safeWriteStorage("qr_wishlist", wishlist);
  }, [wishlist]);

  useEffect(() => {
    const checkExpiry = () => {
      const todayString = new Date().toISOString().split("T")[0];
      setItems((prev) => {
        let changed = false;
        const next = prev.map((it) => {
          if (!it.isAvailable && it.rentedTill && it.rentedTill < todayString) {
            changed = true;
            return { ...it, isAvailable: true, rentedTill: null };
          }
          return it;
        });
        return changed ? next : prev;
      });
    };
    checkExpiry();
    const timer = setInterval(checkExpiry, 60000 * 5);
    return () => clearInterval(timer);
  }, []);

  const persistUser = useCallback((nextUser, remember = true) => {
    try {
      localStorage.removeItem("qr_user");
      sessionStorage.removeItem("qr_user");
      if (remember) {
        localStorage.setItem("qr_user", JSON.stringify(nextUser));
      } else {
        sessionStorage.setItem("qr_user", JSON.stringify(nextUser));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSignup = useCallback(
    (userData) => {
      const newUser = {
        id: userData.id || Date.now(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        city: userData.city,
        role: userData.role || "renter",
        joinedDate:
          userData.joinedDate || new Date().toLocaleDateString("en-IN"),
      };
      setUser(newUser);
      persistUser(newUser, true);
    },
    [persistUser]
  );

  const handleLogin = useCallback(
    (userData, options = {}) => {
      const { remember = true } = options;
      const safeUser = {
        id: userData.id || Date.now(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        city: userData.city,
        role: userData.role || "renter",
        joinedDate:
          userData.joinedDate || new Date().toLocaleDateString("en-IN"),
      };
      setUser(safeUser);
      persistUser(safeUser, remember);
    },
    [persistUser]
  );

  const handleLogout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem("qr_user");
      sessionStorage.removeItem("qr_user");
      localStorage.removeItem("qr_tokens");
    } catch {
      // Ignore storage errors
    }
    routerNavigate("/");
  }, [routerNavigate]);

  const updateUserRole = useCallback((newRole) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, role: newRole };
      try {
        if (localStorage.getItem("qr_user")) {
          localStorage.setItem("qr_user", JSON.stringify(updated));
        } else {
          sessionStorage.setItem("qr_user", JSON.stringify(updated));
        }
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const addItem = useCallback(
    (itemData) => {
      const newItem = {
        ...itemData,
        id: Date.now(),
        ownerId: user?.id,
        ownerName: user?.name || "QuickRent Member",
        createdAt: new Date().toISOString(),
        isAvailable: true,
        rentedTill: null,
        rentCount: 0,
        rating: "New",
      };
      setItems((prev) => [newItem, ...prev]);
      return newItem;
    },
    [user]
  );

  const updateItem = useCallback((itemId, updates) => {
    setItems((prev) =>
      prev.map((it) => (String(it.id) === String(itemId) ? { ...it, ...updates } : it))
    );
  }, []);

  const deleteItem = useCallback((itemId) => {
    setItems((prev) => prev.filter((it) => String(it.id) !== String(itemId)));
    setWishlist((prev) => prev.filter((id) => String(id) !== String(itemId)));
  }, []);

  const updateRentalStatus = useCallback(
    (rentalId, newStatus) => {
      const target = rentals.find((r) => String(r.id) === String(rentalId));
      setRentals((prev) =>
        prev.map((r) =>
          String(r.id) === String(rentalId) ? { ...r, status: newStatus } : r
        )
      );
      if (target && (newStatus === "completed" || newStatus === "cancelled")) {
        setItems((prev) =>
          prev.map((it) =>
            String(it.id) === String(target.itemId)
              ? { ...it, isAvailable: true, rentedTill: null }
              : it
          )
        );
      }
    },
    [rentals]
  );

  const rentItem = useCallback(
    (rentalData) => {
      const receiptSuffix = Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase();
      const newRental = {
        ...rentalData,
        id: Date.now(),
        renterId: user?.id,
        renterName: rentalData.renterName || user?.name,
        renterEmail: rentalData.renterEmail || user?.email,
        renterPhone: rentalData.renterPhone || user?.phone,
        status: "active",
        createdAt: new Date().toISOString(),
        receiptId: `QR-${receiptSuffix}`,
      };
      setRentals((prev) => [newRental, ...prev]);
      setItems((prev) =>
        prev.map((it) =>
          it.id === rentalData.itemId
            ? {
                ...it,
                isAvailable: false,
                rentedTill: rentalData.endDate,
                rentCount: (it.rentCount || 0) + 1,
              }
            : it
        )
      );
      return newRental;
    },
    [user]
  );

  const toggleWishlist = useCallback((itemId) => {
    setWishlist((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  }, []);

  const navigate = useCallback(
    (page, item = null) => {
      setSelectedItem(item);
      const targetPath = PAGE_TO_PATH[page] || "/";
      routerNavigate(targetPath);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [routerNavigate]
  );

  const openAuth = useCallback(
    (mode = "login") => {
      const target =
        mode === "signup"
          ? "/signup"
          : mode === "forgot"
            ? "/forgot-password"
            : "/login";
      routerNavigate(target, { state: { from: location.pathname } });
    },
    [routerNavigate, location.pathname]
  );

  return (
    <ErrorBoundary>
      <AuthContext.Provider
        value={{
          user,
          handleLogin,
          handleSignup,
          handleLogout,
          updateUserRole,
        }}
      >
        <AppContext.Provider
          value={{
            items,
            rentals,
            wishlist,
            addItem,
            updateItem,
            deleteItem,
            rentItem,
            updateRentalStatus,
            toggleWishlist,
            selectedItem,
          }}
        >
          <div
            style={{
              minHeight: "100dvh",
              display: "flex",
              flexDirection: "column",
              background: isAuthRoute ? "#ffffff" : "var(--bg)",
              color: "var(--ink)",
            }}
          >
            {!isAuthRoute && (
              <Navbar
                currentPage={currentPage}
                navigate={navigate}
                openAuth={openAuth}
              />
            )}

            <main style={{ flex: 1 }}>
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route path="/" element={<Hero navigate={navigate} />} />
                  <Route
                    path="/rent"
                    element={<RentPage navigate={navigate} openAuth={openAuth} />}
                  />
                  <Route
                    path="/items/:id"
                    element={
                      <ItemDetailPage navigate={navigate} openAuth={openAuth} />
                    }
                  />
                  <Route
                    path="/list"
                    element={<ListPage navigate={navigate} openAuth={openAuth} />}
                  />
                  <Route
                    path="/about"
                    element={<AboutPage navigate={navigate} />}
                  />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/cookie" element={<CookiePage />} />
                  <Route
                    path="/profile"
                    element={<ProfilePage navigate={navigate} />}
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route
                    path="/forgot-password"
                    element={
                      <ForgotPassword onBack={() => routerNavigate("/login")} />
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>

            {!isAuthRoute && <Footer navigate={navigate} />}
          </div>
        </AppContext.Provider>
      </AuthContext.Provider>
    </ErrorBoundary>
  );
}
