export default function Footer({ navigate }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#09090B] text-[#A1A1AA] border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          <div>
            <button
              type="button"
              onClick={() => navigate("home")}
              className="font-heading text-xl font-semibold tracking-tight text-white bg-transparent border-0"
            >
              QuickRent
            </button>
            <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed max-w-xs">
              Peer-to-peer product rental marketplace for cameras, electronics,
              vehicles, tools, outdoor gear, and event equipment.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("home")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("rent")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Browse Items
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("list")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  List an Item
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("about")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  About
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="mailto:support@quickrent.in"
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  support@quickrent.in
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("profile")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  My Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("login")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("signup")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Create Account
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("privacy")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("terms")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("cookie")}
                  className="text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Cookie Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <p>© {year} QuickRent. All rights reserved.</p>
          <p>Local product rentals with transparent daily pricing.</p>
        </div>
      </div>
    </footer>
  );
}
