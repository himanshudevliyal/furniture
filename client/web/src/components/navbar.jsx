"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, MessageSquareQuote, Pin, Search, ShoppingBag } from "lucide-react";
import MobileMenu from "@/components/mobile-menu";
import CategoryMegaMenu from "@/components/category-mega-menu";
import { useCategories } from "@/hooks/use-categories";
import { useCart } from "@/hooks/use-cart";
import { usePinboard } from "@/hooks/use-pinboard";
import SearchBar from "./search-bar";
function IconBadge({ count }) {
  if (count === undefined || count === null) return null;

  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] font-semibold leading-none text-white">
      {count}
    </span>
  );
}

function IconButton({ label, children, badge, className = "", onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-transparent p-0 text-current transition-opacity hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 ${className}`}
    >
      {badge !== undefined && <IconBadge count={badge} />}
      {children}
    </button>
  );
}

// Nav links shown after "Products"
const navLinks = [
  { label: "Projects", href: "/projects" },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "About Us", href: "/about" },
      { label: "Our Clients", href: "/clients" },
      { label: "Solution", href: "/solution" },
      { label: "Workshop", href: "/workshop" },
      { label: "Showroom", href: "/showroom" },
      { label: "Quality", href: "/quality" },
    ],
  },
  {
    label: "Inspiration",
    href: "/materials-colors",
    children: [
      { label: "Materials & Colors", href: "/materials-colors" },
      { label: "Blogs", href: "/blog" },
      { label: "Resources", href: "/resources" },
    ],
  },
  { label: "Contact Us", href: "/contact" },
];

const linkClass =
  "flex items-center gap-1 whitespace-nowrap text-[15px] font-medium tracking-[0.01em] text-neutral-900 transition-colors hover:text-black xl:text-[16px]";

export default function Navbar() {
  const pathname = usePathname();
  const onQuote = pathname === "/contact";

  const { data: categoriesData, isLoading: categoriesLoading } =
    useCategories();
  const { cartCount, toggleCart } = useCart();
  const { pinCount, openPinboard } = usePinboard();
  const [searchOpen, setSearchOpen] = useState(false);

  // fetchCategories() already unwraps `{ status, data }`
// fetchCategories() already unwraps `{ status, data }`
  const categories = categoriesData?.categories ?? [];
  const [productsOpen, setProductsOpen] = useState(false);
  const closeTimeoutRef = useRef(null);

  const cancelClose = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    cancelClose();
    setProductsOpen(true);
  }, [cancelClose]);

  const closeNow = useCallback(() => {
    cancelClose();
    setProductsOpen(false);
  }, [cancelClose]);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimeoutRef.current = setTimeout(() => setProductsOpen(false), 150);
  }, [cancelClose]);

  // Close on route change (adjusting state during render avoids the extra
  // render an effect would cause). Any pending close timer just sets false.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setProductsOpen(false);
  }

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeNow();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeNow]);

  // Clear pending timer on unmount
  useEffect(() => cancelClose, [cancelClose]);

  return (
    <header
      onMouseLeave={scheduleClose}
      className="sticky  relative inset-x-0 top-0 z-[9999] w-full border-b border-neutral-200 bg-white text-neutral-900"
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1600px] items-center justify-between gap-4 px-5 md:h-[92px] md:px-12 xl:px-16">
        {/* LEFT — hamburger (mobile/tablet) + logo */}
        <div className="flex shrink-0 pt-2 pb-1 items-center gap-3">

          <Link
            href="/"
            aria-label="Natraj Office Furniture home"
            className="flex shrink-0 items-center"
          >
            <Image
              width={1200}
              height={329}
              className="h-[50px] w-auto object-contain md:h-[66px]"
              src="/logo-natraj-v3.png"
              alt="Natraj Office Furniture logo"
              priority
            />
          </Link>
        </div>

        {/* RIGHT — nav links + CTA + icons */}
        <div className="flex min-w-0 items-center gap-5 xl:gap-10">
          <nav
            aria-label="Main"
            className="hidden items-center gap-7 lg:flex xl:gap-12"
          >
            {/* PRODUCTS — hover opens the mega menu */}
            <Link
              href="/products"
              onMouseEnter={openMenu}
              onClick={closeNow}
              onFocus={openMenu}
              aria-haspopup="true"
              aria-expanded={productsOpen}
              className={linkClass}
            >
              Products
              <ChevronDown
                aria-hidden="true"
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                  productsOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
              />
            </Link>

            {navLinks.map((link) =>
              link.children ? (
                // Small hover dropdown (CSS only)
                <div
                  key={link.label}
                  onMouseEnter={closeNow}
                  className="group/dd relative flex h-full items-center"
                >
                  <Link href={link.href} aria-haspopup="true" className={linkClass}>
                    {link.label}
                    <ChevronDown
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/dd:rotate-180"
                      strokeWidth={1.5}
                    />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-hover/dd:visible group-hover/dd:opacity-100 group-focus-within/dd:visible group-focus-within/dd:opacity-100">
                    <ul className="min-w-[200px] border border-neutral-200 bg-white py-2 shadow-lg">
                      {link.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className="block whitespace-nowrap px-5 py-2.5 text-[16px] text-neutral-800 transition-colors hover:bg-neutral-50 hover:text-[#E87717]"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  onMouseEnter={closeNow}
                  className={linkClass}
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>

          {/* Get a Quote: outlined pill; orange fills in from the left on
              hover, presses in on click, and stays filled on the contact page. */}
          <Link
            href="/contact#enquiry"
            onMouseEnter={closeNow}
            aria-current={onQuote ? "page" : undefined}
            className={`group relative !hidden h-9 items-center gap-2 whitespace-nowrap rounded-full border pl-4 pr-1 text-[13px] font-medium transition-[color,border-color,box-shadow,transform] duration-300 active:scale-95 lg:!flex ${
              onQuote
                ? "border-[#E87717] bg-[#E87717] text-white shadow-[0_4px_14px_rgba(232,119,23,0.35)]"
                : "border-[#E87717]/50 text-neutral-900 hover:border-[#E87717] hover:text-white hover:shadow-[0_4px_14px_rgba(232,119,23,0.35)] active:bg-[#C9620E]"
            }`}
          >
            {/* Fill is clipped by its own wrapper so the icon can jump out of the button. */}
            <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
            <span
              className={`absolute inset-0 origin-left bg-[#E87717] transition-transform duration-300 ease-out group-active:bg-[#C9620E] ${
                onQuote ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
              }`}
            />
            </span>
            {/* Orange light running around the border (globals.css). */}
            {!onQuote && (
              <span aria-hidden="true" className="border-beam-wrap group-hover:opacity-0">
                <span className="border-beam" />
              </span>
            )}
            <span className="relative">Get a Quote</span>
            <span
              className={`relative flex h-7 w-7 animate-cal-ring items-center justify-center rounded-full shadow-sm transition-colors duration-300 group-hover:[animation-duration:1.3s] motion-reduce:animate-none ${
                onQuote ? "bg-white text-[#E87717]" : "bg-[#E87717] text-white group-hover:bg-white group-hover:text-[#E87717]"
              }`}
            >
              <MessageSquareQuote aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </span>
          </Link>

          <div
            onMouseEnter={closeNow}
            className="flex items-center gap-1 text-neutral-900 md:gap-2   "
          >
         <IconButton label="Search" onClick={() => setSearchOpen((v) => !v)}>
  <Search aria-hidden="true" className="h-[19px] w-[19px] shrink-0" strokeWidth={1.5} />
</IconButton>

            <IconButton
              label="Pinboard"
              badge={pinCount > 0 ? pinCount : undefined}
              onClick={openPinboard}
            >
              <Pin
                aria-hidden="true"
                className="h-[19px] w-[19px] shrink-0"
                strokeWidth={1.5}
              />
            </IconButton>

            <IconButton
              label="Cart"
              badge={cartCount > 0 ? cartCount : undefined}
              onClick={toggleCart}
            >
              <ShoppingBag
                aria-hidden="true"
                className="h-[19px] w-[19px] shrink-0"
                strokeWidth={1.5}
              />
            </IconButton>
          </div>

                    <MobileMenu
                      categories={categories}
                      links={navLinks}
                    />

        </div>
      </div>

      {/* MEGA MENU — all categories + sub-categories (desktop) */}
      {/* Always mounted so both opening and closing can animate. */}
      <CategoryMegaMenu
        open={productsOpen}
        categories={categories}
        loading={categoriesLoading}
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
        onNavigate={closeNow}
      />

      <SearchBar
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        categories={categories}
      />
    </header>
  );
}




















