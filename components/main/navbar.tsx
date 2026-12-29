"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Search as SearchIcon,
  ShoppingCart,
  ChevronDown,
  LogIn,
  LogOut,
  User,
  Mail,
  Instagram,
  Facebook,
} from "lucide-react";
import { gsap } from "gsap";
import { Button } from "@/components/ui/button";
import { useCart } from "@/app/cart/CartProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { toast } from "react-hot-toast";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/exams", label: "Exams" },
  { href: "/blog", label: "Blog" },
  { href: "/aboutus", label: "About Us" },
  { href: "/guarantee", label: "Guarantee" },
  { href: "/contactus", label: "Contact Us" },
  { href: "/faqs", label: "FAQ's" },
];

type SearchResult = {
  kind: "exam";
  slug: string;
  examcode: string;
  title: string;
  vendor: string;
  vendorSlug: string;
  href: string;
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const headerRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const searchSheetRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const { items } = useCart();

  const cartCount = useMemo(
    () => new Set(items.map((item) => `${item.vendorSlug ?? ""}/${item.slug}`)).size,
    [items]
  );

  const hideAuthButton = pathname === "/login" || pathname === "/signup";

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
    setResults([]);
    setSearching(false);
    setActiveIdx(0);
  };

  useEffect(() => {
    if (!headerRef.current) return;

    gsap.fromTo(
      headerRef.current,
      { y: -22, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform",
      }
    );
  }, []);

  useEffect(() => {
    if (!drawerOpen || !drawerRef.current) return;

    gsap.fromTo(
      drawerRef.current,
      { x: "100%" },
      {
        x: "0%",
        duration: 0.45,
        ease: "power3.out",
      }
    );

    gsap.fromTo(
      ".mobile-menu-link",
      { x: 22, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.35,
        stagger: 0.045,
        delay: 0.12,
        ease: "power3.out",
      }
    );
  }, [drawerOpen]);

  useEffect(() => {
    if (!searchOpen || !searchSheetRef.current) return;

    gsap.fromTo(
      searchSheetRef.current,
      { y: -35, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power3.out",
      }
    );

    gsap.fromTo(
      ".search-animate",
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.07,
        delay: 0.12,
        ease: "power3.out",
      }
    );

    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 120);

    return () => clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;

    const query = searchQuery.trim();

    if (!query) {
      setResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          cache: "no-store",
        });

        const data = await res.json();

        setResults(Array.isArray(data.results) ? data.results : []);
        setActiveIdx(0);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const openResult = (idx = 0, skipVendorCheck = false) => {
    const trimmed = searchQuery.trim().toLowerCase();

    if (!trimmed) {
      searchInputRef.current?.focus();
      return;
    }

    if (!skipVendorCheck && idx === 0 && results.length > 0) {
      const vendorMatch = results.find((r) => {
        const vendorName = r.vendor?.toLowerCase() ?? "";
        const vendorSlug = r.vendorSlug?.toLowerCase() ?? "";

        return vendorName === trimmed || vendorSlug === trimmed;
      });

      if (vendorMatch?.vendorSlug) {
        closeSearch();
        router.push(`/exams/${encodeURIComponent(vendorMatch.vendorSlug)}`);
        return;
      }
    }

    const result = results[idx];

    if (!result) return;

    closeSearch();
    router.push(result.href);
  };

  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      openResult(activeIdx);
      return;
    }

    if (e.key === "Escape") {
      closeSearch();
      return;
    }

    if (!results.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % results.length);
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + results.length) % results.length);
    }
  };

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    const readUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      if (error && error.name !== "AuthSessionMissingError" && error.status !== 401) {
        console.error("Could not verify the navigation session.", error);
        setSessionEmail(null);
        return;
      }
      setSessionEmail(data.user?.email ?? null);
    };

    void readUser();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    closeSearch();
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!menuRef.current) return;

      if (!menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("click", onDocClick);

    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await createSupabaseBrowserClient().auth.signOut();
      if (error) {
        console.error("Supabase sign-out failed.", error);
        toast.error("Could not sign out. Please try again.");
        return;
      }
      setSessionEmail(null);
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Supabase sign-out failed.", error);
      toast.error("Could not sign out. Please try again.");
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        closeSearch();
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow =
      drawerOpen || searchOpen ? "hidden" : "";

    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [drawerOpen, searchOpen]);

  return (
    <>
      <div className="hidden sm:block w-full bg-slate-900 text-slate-200 text-sm py-2">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          <a href="mailto:support@examspilot.com" className="flex items-center gap-2 hover:text-[#65be08] transition-colors">
            <Mail className="h-4 w-4" />
            <span className="font-medium">support@examspilot.com</span>
          </a>
          <div className="flex items-center gap-4">
            <a href="https://www.facebook.com/profile.php?id=61591571468940" target="_blank" rel="noopener noreferrer" className="hover:text-[#65be08] transition-colors">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="https://www.instagram.com/examspilot_" target="_blank" rel="noopener noreferrer" className="hover:text-[#65be08] transition-colors">
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <header
        ref={headerRef}
        className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl"
      >
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          <Link prefetch={true} href="/" className="flex shrink-0 items-center">
            <img
              src="/ExamsPilot_logo_transparent_cropped.png"
              alt="ExamsPilot"
              className="h-auto w-[132px] sm:w-[148px] lg:w-[162px]"
            />
          </Link>

          <nav className="hidden items-center justify-center gap-1 rounded-full border border-slate-200 bg-slate-50/90 px-2 py-2 lg:flex">
            {LINKS.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={true}
                  className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-all duration-300 xl:px-5 ${
                    isActive
                      ? "bg-[#65be08] text-white shadow-sm"
                      : "text-slate-700 hover:bg-white hover:text-[#229d13] hover:shadow-sm"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3">
            <button
              aria-label="Open Search"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition-all duration-300 hover:border-[#65be08]/50 hover:bg-[#65be08]/10 hover:text-[#229d13]"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            <Link
              prefetch={true}
              href="/checkout"
              aria-label="Cart"
              title="Cart"
              className="relative cursor-pointer inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition-all duration-300 hover:border-[#65be08]/50 hover:bg-[#65be08]/10 hover:text-[#229d13]"
            >
              <ShoppingCart className="h-5 w-5" />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#65be08] px-1 text-[11px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            {!hideAuthButton && !sessionEmail && (
              <Link prefetch={true} href="/login" className="hidden md:block">
                <Button className="h-10 rounded-full cursor-pointer !bg-[#65be08] px-5 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:!bg-[#229d13] hover:shadow-md">
                  <LogIn className="mr-2 h-4 w-4" />
                  Login / Register
                </Button>
              </Link>
            )}

            {sessionEmail && (
              <div ref={menuRef} className="relative hidden md:block">
                <button
                  onClick={() => setMenuOpen((s) => !s)}
                  className="cursor-pointer inline-flex h-10 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-300 hover:border-[#65be08]/50 hover:bg-[#65be08]/10"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  title="Account"
                >
                  <User className="h-4 w-4" />
                  Account
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                  >
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Signed in as
                      </p>
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {sessionEmail}
                      </p>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="cursor-pointer flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-green-50 hover:text-[#229d13]"
                      role="menuitem"
                    >
                      My Profile
                    </Link>
                    <Link
                      href="/my-exams"
                      onClick={() => setMenuOpen(false)}
                      className="cursor-pointer flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-green-50 hover:text-[#229d13]"
                      role="menuitem"
                    >
                      My Exams
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="cursor-pointer flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                      role="menuitem"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              aria-label="Open Menu"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition-all duration-300 hover:border-[#65be08]/50 hover:bg-[#65be08]/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-[9999] lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />

          <aside
            ref={drawerRef}
            className="absolute right-0 top-0 flex h-screen w-[88%] max-w-[390px] flex-col overflow-y-auto rounded-l-[28px] bg-white shadow-2xl ring-1 ring-black/5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5">
              <Link prefetch={true} href="/" className="flex items-center">
                <img
                  src="/ExamsPilot_logo_transparent_cropped.png"
                  alt="ExamsPilot"
                  className="h-auto w-36"
                />
              </Link>

              <button
                aria-label="Close Menu"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-800 transition-all duration-300 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-2 px-4 py-5">
              {LINKS.map((link) => {
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`mobile-menu-link rounded-2xl px-4 py-3 text-base font-semibold transition-all duration-300 ${
                      isActive
                        ? "bg-[#65be08] text-white shadow-sm"
                        : "bg-slate-50 text-slate-700 hover:bg-[#65be08]/10 hover:text-[#229d13]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-slate-200 px-4 py-5">
              {!hideAuthButton && !sessionEmail && (
                <Link
                  prefetch={true}
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#65be08] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-300 hover:bg-[#229d13]"
                >
                  <LogIn className="h-4 w-4" />
                  Login / Register
                </Link>
              )}

              {!hideAuthButton && sessionEmail && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-slate-50 px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Signed in as
                    </p>
                    <p className="truncate text-sm font-semibold text-slate-700">
                      {sessionEmail}
                    </p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setDrawerOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-green-100 bg-green-50 px-5 py-3 text-sm font-bold text-green-700 transition-all duration-300 hover:bg-green-100 hover:text-[#229d13]"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/my-exams"
                    onClick={() => setDrawerOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-green-100 bg-green-50 px-5 py-3 text-sm font-bold text-green-700 transition-all duration-300 hover:bg-green-100 hover:text-[#229d13]"
                  >
                    My Exams
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      setDrawerOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition-all duration-300 hover:bg-red-100"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {searchOpen && (
        <div className="fixed inset-0 z-[9998]">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={closeSearch}
          />

          <div
            ref={searchSheetRef}
            role="dialog"
            aria-modal="true"
            className="absolute inset-x-0 top-0 max-h-[88vh] overflow-y-auto rounded-b-[30px] border-b border-slate-200 bg-white shadow-2xl"
          >
            <div className="mx-auto w-full max-w-[1240px] px-4 py-5 sm:px-6 md:px-8 lg:px-10 xl:px-14">
              <div className="search-animate flex items-center justify-between gap-4">
                <Link prefetch={true} href="/" className="flex items-center">
                  <img
                    src="/ExamsPilot_logo_transparent_cropped.png"
                    alt="ExamsPilot"
                    className="h-auto w-36 sm:w-40"
                  />
                </Link>

                <button
                  aria-label="Close Search"
                  onClick={closeSearch}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-800 transition-all duration-300 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="search-animate mt-8">
                <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#229d13]">
                  Search Exams
                </p>

                <div className="relative">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search exam code, title, or vendor..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 pr-14 text-base font-semibold text-slate-900 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-[#65be08] focus:bg-white focus:ring-4 focus:ring-[#65be08]/10 sm:text-lg md:text-xl"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={onSearchKey}
                  />

                  <button
                    aria-label="Submit Search"
                    onClick={() => openResult(0)}
                    className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#65be08] text-white transition-all duration-300 hover:bg-[#229d13]"
                  >
                    <SearchIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="search-animate mt-5 max-h-[52vh] overflow-y-auto pr-1">
                {!searchQuery && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-500">
                    Start typing to search exams, titles, or vendors.
                  </div>
                )}

                {searching && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-500">
                    Searching...
                  </div>
                )}

                {!searching && searchQuery && results.length === 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-500">
                    No matches found.
                  </div>
                )}

                {!searching && results.length > 0 && (
                  <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    {results.map((result, idx) => (
                      <li
                        key={`${result.slug}-${idx}`}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => openResult(idx, true)}
                        className={`flex cursor-pointer flex-col gap-3 border-b border-slate-100 px-4 py-4 transition-all duration-300 last:border-b-0 sm:flex-row sm:items-center sm:justify-between ${
                          idx === activeIdx
                            ? "bg-[#65be08]/10"
                            : "bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-slate-900 sm:text-base">
                            {result.title}{" "}
                            {result.examcode ? `(${result.examcode})` : ""}
                          </div>

                          <div className="mt-1 truncate text-xs font-medium text-slate-500 sm:text-sm">
                            {result.vendor} • {result.slug}
                          </div>
                        </div>

                        <span className="inline-flex w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                          Open exam
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}