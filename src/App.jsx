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
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import { mapProfile, mapItem, mapRental } from "./lib/mappers";

const RentPage = lazy(() => import("./pages/RentPage"));
const ItemDetailPage = lazy(() => import("./pages/ItemDetailPage"));
const ListPage = lazy(() => import("./pages/ListPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const RefundPolicyPage = lazy(() => import("./pages/RefundPolicyPage"));
const CookiePage = lazy(() => import("./pages/CookiePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const ForgotPassword = lazy(() => import("./components/ForgotPassword"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const PAGE_TO_PATH = {
  home: "/",
  rent: "/rent",
  list: "/list",
  about: "/about",
  privacy: "/privacy-policy",
  terms: "/terms",
  refund: "/refund-policy",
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
  "/refund-policy": "refund",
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
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password";

  const [selectedItem, setSelectedItem] = useState(null);
  const [user, setUser] = useState(() =>
    isSupabaseConfigured ? null : readStoredUser()
  );
  const [items, setItems] = useState(() => {
    if (isSupabaseConfigured) return [];
    const saved = safeReadStorage("qr_items", []);
    return Array.isArray(saved) && saved.length > 0 ? saved : getDemoItems();
  });
  const [rentals, setRentals] = useState(() =>
    isSupabaseConfigured ? [] : safeReadStorage("qr_rentals", [])
  );
  const [wishlist, setWishlist] = useState(() =>
    isSupabaseConfigured ? [] : safeReadStorage("qr_wishlist", [])
  );

  // Clear stale preview localStorage data when Supabase is active
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    try {
      localStorage.removeItem("qr_items");
      localStorage.removeItem("qr_rentals");
      localStorage.removeItem("qr_wishlist");
      localStorage.removeItem("qr_accounts");
      localStorage.removeItem("qr_user");
      sessionStorage.removeItem("qr_user");
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let active = true;

    const loadProfileForUser = async (authUser) => {
      if (!authUser) {
        if (active) setUser(null);
        return;
      }
      const { data: profileRow } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();
      if (active) setUser(mapProfile(profileRow, authUser));
    };

    supabase.auth.getSession().then(({ data }) => {
      loadProfileForUser(data?.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        loadProfileForUser(session?.user ?? null);
      }
    );

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let active = true;

    const fetchItems = async () => {
      const { data, error } = await supabase
        .from("items")
        .select("*, item_images(id, storage_path, public_url, sort_order)")
        .order("created_at", { ascending: false });
      if (!error && Array.isArray(data) && active) {
        setItems(data.map(mapItem));
      }
    };

    fetchItems();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    if (!user?.id || typeof user.id !== "string") {
      return undefined;
    }
    let active = true;

    const fetchPrivateData = async () => {
      const [wishRes, rentRes] = await Promise.all([
        supabase.from("wishlists").select("item_id").eq("user_id", user.id),
        supabase
          .from("rentals")
          .select("*")
          .or(`renter_id.eq.${user.id},owner_id.eq.${user.id}`)
          .order("created_at", { ascending: false }),
      ]);
      if (active && !wishRes.error && Array.isArray(wishRes.data)) {
        setWishlist(wishRes.data.map((w) => w.item_id));
      }
      if (active && !rentRes.error && Array.isArray(rentRes.data)) {
        setRentals(rentRes.data.map(mapRental));
      }
    };

    fetchPrivateData();
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!isSupabaseConfigured) safeWriteStorage("qr_items", items);
  }, [items]);

  useEffect(() => {
    if (!isSupabaseConfigured) safeWriteStorage("qr_rentals", rentals);
  }, [rentals]);

  useEffect(() => {
    if (!isSupabaseConfigured) safeWriteStorage("qr_wishlist", wishlist);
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

  const handleLogout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setWishlist([]);
    setRentals([]);
    try {
      localStorage.removeItem("qr_user");
      sessionStorage.removeItem("qr_user");
      localStorage.removeItem("qr_tokens");
    } catch {
      // Ignore storage errors
    }
    routerNavigate("/");
  }, [routerNavigate]);

  const updateUserRole = useCallback(
    async (newRole) => {
      if (isSupabaseConfigured && supabase && user?.id) {
        const { error } = await supabase
          .from("profiles")
          .update({ role: newRole })
          .eq("id", user.id);
        if (error) return;
      }
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, role: newRole };
        if (!isSupabaseConfigured) {
          try {
            if (localStorage.getItem("qr_user")) {
              localStorage.setItem("qr_user", JSON.stringify(updated));
            } else {
              sessionStorage.setItem("qr_user", JSON.stringify(updated));
            }
          } catch {
            // Ignore storage errors
          }
        }
        return updated;
      });
    },
    [user]
  );

  const addItem = useCallback(
    async (itemData) => {
      if (isSupabaseConfigured && supabase && user?.id) {
        const { data: created, error } = await supabase
          .from("items")
          .insert({
            owner_id: user.id,
            title: itemData.title,
            category: itemData.category,
            description: itemData.description,
            price_per_day: Number(itemData.price),
            deposit: Number(itemData.deposit || 0),
            city: itemData.city,
            condition: itemData.condition,
            available_from: itemData.availableFrom || null,
            is_available: true,
          })
          .select("*")
          .single();

        if (error || !created) {
          throw new Error(error?.message || "Could not create listing.");
        }

        const uploadedRecords = [];
        const rawImages = Array.isArray(itemData.images) ? itemData.images : [];
        for (let i = 0; i < rawImages.length; i++) {
          const entry = rawImages[i];
          if (entry && typeof entry === "object" && entry.blob) {
            const ext = entry.ext || "webp";
            const fileName = `${crypto.randomUUID()}.${ext}`;
            const storagePath = `${user.id}/${created.id}/${fileName}`;
            const { error: upErr } = await supabase.storage
              .from("item-images")
              .upload(storagePath, entry.blob, {
                contentType: entry.contentType || "image/webp",
                cacheControl: "31536000",
                upsert: false,
              });
            if (!upErr) {
              const { data: pub } = supabase.storage
                .from("item-images")
                .getPublicUrl(storagePath);
              const { data: imgRow } = await supabase
                .from("item_images")
                .insert({
                  item_id: created.id,
                  owner_id: user.id,
                  storage_path: storagePath,
                  public_url: pub.publicUrl,
                  sort_order: i,
                })
                .select("*")
                .single();
              if (imgRow) uploadedRecords.push(imgRow);
            }
          }
        }

        const mapped = mapItem({
          ...created,
          item_images: uploadedRecords,
          owner_name: user.name,
        });
        setItems((prev) => [mapped, ...prev]);
        return mapped;
      }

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

  const updateItem = useCallback(async (itemId, updates) => {
    if (isSupabaseConfigured && supabase) {
      const dbUpdates = {};
      if (updates.title !== undefined) dbUpdates.title = updates.title;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.price !== undefined) dbUpdates.price_per_day = Number(updates.price);
      if (updates.deposit !== undefined) dbUpdates.deposit = Number(updates.deposit);
      if (updates.city !== undefined) dbUpdates.city = updates.city;
      if (updates.condition !== undefined) dbUpdates.condition = updates.condition;
      if (updates.isAvailable !== undefined) dbUpdates.is_available = updates.isAvailable;
      if (updates.rentedTill !== undefined) dbUpdates.rented_till = updates.rentedTill;

      const { error } = await supabase
        .from("items")
        .update(dbUpdates)
        .eq("id", itemId);
      if (error) return;
    }
    setItems((prev) =>
      prev.map((it) => (String(it.id) === String(itemId) ? { ...it, ...updates } : it))
    );
  }, []);

  const deleteItem = useCallback(
    async (itemId) => {
      if (isSupabaseConfigured && supabase) {
        const target = items.find((it) => String(it.id) === String(itemId));
        const paths = (target?.imageRecords || [])
          .map((img) => img.storage_path)
          .filter(Boolean);
        if (paths.length > 0) {
          await supabase.storage.from("item-images").remove(paths);
        }
        const { error } = await supabase.from("items").delete().eq("id", itemId);
        if (error) return;
      }
      setItems((prev) => prev.filter((it) => String(it.id) !== String(itemId)));
      setWishlist((prev) => prev.filter((id) => String(id) !== String(itemId)));
    },
    [items]
  );

  const updateRentalStatus = useCallback(
    async (rentalId, newStatus, meta = {}) => {
      const target = rentals.find((r) => String(r.id) === String(rentalId));
      const { returnedAt, depositStatus, returnNotes } = meta;

      if (isSupabaseConfigured && supabase) {
        const dbUpdate = { status: newStatus };
        if (returnedAt !== undefined) dbUpdate.returned_at = returnedAt;
        if (depositStatus !== undefined) dbUpdate.deposit_status = depositStatus;
        if (returnNotes !== undefined) dbUpdate.return_notes = returnNotes;

        const { error } = await supabase
          .from("rentals")
          .update(dbUpdate)
          .eq("id", rentalId);
        if (error) return;

        if (target && (newStatus === "completed" || newStatus === "cancelled")) {
          await supabase
            .from("items")
            .update({ is_available: true, rented_till: null })
            .eq("id", target.itemId);
        }
      }
      setRentals((prev) =>
        prev.map((r) =>
          String(r.id) === String(rentalId)
            ? {
                ...r,
                status: newStatus,
                ...(returnedAt !== undefined ? { returnedAt } : {}),
                ...(depositStatus !== undefined ? { depositStatus } : {}),
                ...(returnNotes !== undefined ? { returnNotes } : {}),
              }
            : r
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
    async (rentalData) => {
      const receiptId =
        rentalData.receiptId ||
        `QR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

      if (isSupabaseConfigured && supabase && user?.id) {
        const { data: created, error } = await supabase
          .from("rentals")
          .insert({
            item_id: rentalData.itemId,
            renter_id: user.id,
            owner_id: rentalData.itemOwnerId,
            receipt_id: receiptId,
            invoice_number: rentalData.invoiceNumber,
            start_date: rentalData.startDate,
            end_date: rentalData.endDate,
            days: Number(rentalData.days),
            item_title: rentalData.itemTitle,
            item_category: rentalData.itemCategory,
            item_condition: rentalData.itemCondition,
            item_city: rentalData.itemCity,
            daily_rate: Number(rentalData.itemPrice),
            rent_total: Number(rentalData.totalPrice),
            delivery_fee: Number(rentalData.deliveryFee || 0),
            platform_fee: Number(rentalData.platformFee || 0),
            deposit: Number(rentalData.deposit || 0),
            grand_total: Number(rentalData.grandTotal),
            delivery_method: rentalData.deliveryMethod,
            delivery_slot: rentalData.deliverySlot || null,
            delivery_address: rentalData.deliveryAddress || null,
            renter_name: rentalData.renterName || user.name,
            renter_email: rentalData.renterEmail || user.email,
            renter_phone: rentalData.renterPhone || user.phone || "0000000000",
            owner_name: rentalData.ownerName || "QuickRent Partner",
            notes: rentalData.message || null,
            status: "active",
            payment_status: "paid",
            payment_method: rentalData.paymentMethod || "Razorpay (Test Mode)",
            razorpay_order_id: rentalData.orderId || null,
            razorpay_payment_id: rentalData.paymentId || null,
          })
          .select("*")
          .single();

        if (error || !created) {
          throw new Error(
            error?.message ||
              "Payment succeeded, but saving the booking failed. Contact support with your Payment ID."
          );
        }

        // Update item availability (best-effort; owner RLS may restrict cross-user update)
        await supabase
          .from("items")
          .update({
            is_available: false,
            rented_till: rentalData.endDate,
          })
          .eq("id", rentalData.itemId);

        const mapped = mapRental(created);
        setRentals((prev) => [mapped, ...prev]);
        setItems((prev) =>
          prev.map((it) =>
            String(it.id) === String(rentalData.itemId)
              ? {
                  ...it,
                  isAvailable: false,
                  rentedTill: rentalData.endDate,
                  rentCount: (it.rentCount || 0) + 1,
                }
              : it
          )
        );
        return mapped;
      }

      const newRental = {
        ...rentalData,
        id: Date.now(),
        renterId: user?.id,
        renterName: rentalData.renterName || user?.name,
        renterEmail: rentalData.renterEmail || user?.email,
        renterPhone: rentalData.renterPhone || user?.phone,
        status: "active",
        createdAt: new Date().toISOString(),
        receiptId,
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

  const toggleWishlist = useCallback(
    async (itemId) => {
      const exists = wishlist.includes(itemId);
      if (isSupabaseConfigured && supabase && user?.id) {
        if (exists) {
          const { error } = await supabase
            .from("wishlists")
            .delete()
            .eq("user_id", user.id)
            .eq("item_id", itemId);
          if (error) return;
        } else {
          const { error } = await supabase
            .from("wishlists")
            .insert({ user_id: user.id, item_id: itemId });
          if (error) return;
        }
      }
      setWishlist((prev) =>
        prev.includes(itemId)
          ? prev.filter((id) => id !== itemId)
          : [...prev, itemId]
      );
    },
    [wishlist, user]
  );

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
                  <Route path="/refund-policy" element={<RefundPolicyPage />} />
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
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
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
