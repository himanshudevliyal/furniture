"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, MessageSquareQuote, X } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  categoryHref,
  getSubCategories,
  subCategoryHref,
  subCategoryLabel,
} from "@/components/category-mega-menu";

const rowClass =
  "flex w-full items-center justify-between py-4 text-left text-[17px] font-medium tracking-[0.02em] text-neutral-900 transition-colors hover:text-neutral-600";

const STAGGER_START = 0; // ms, after the panel has started moving
const STAGGER_STEP = 0; // ms between rows
const staggerClass =
  "motion-reduce:animate-none";

function Collapse({ open, children }) {
  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out motion-reduce:transition-none ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

function ProductsAccordion({ categories, onNavigate }) {
  const [open, setOpen] = useState(false);
  const [openCategoryId, setOpenCategoryId] = useState(null);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={rowClass}
      >
        Products
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 transition-transform duration-500 ease-in-out ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <Collapse open={open}>
        <ul className="pb-3 pl-3">
          {categories.map((category) => {
            const subs = getSubCategories(category);
            const isOpen = String(openCategoryId) === String(category.id);

            return (
              <li key={category.id} className="border-l border-neutral-200">
                <div className="flex items-center justify-between">
                  <Link
                    href={categoryHref(category)}
                    onClick={onNavigate}
                    className="flex-1 py-3 pl-4 text-[16px] font-normal text-neutral-800 transition-colors hover:text-black"
                  >
                    {category.title}
                  </Link>

                  {subs.length > 0 && (
                    <button
                      type="button"
                      aria-label={`Toggle ${category.title}`}
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenCategoryId(isOpen ? null : category.id)
                      }
                      className="flex h-10 w-10 items-center justify-center text-neutral-500"
                    >
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform duration-500 ease-in-out ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {subs.length > 0 && (
                  <Collapse open={isOpen}>
                    <ul className="space-y-3.5 pb-3 pl-8">
                      {subs.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={subCategoryHref(category, sub)}
                            onClick={onNavigate}
                            className="block text-[16px] font-normal text-neutral-800 transition-colors hover:text-black"
                          >
                            {subCategoryLabel(sub)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Collapse>
                )}
              </li>
            );
          })}
        </ul>
      </Collapse>
    </div>
  );
}

// A nav link with children (Inspiration, About): same dropdown as Products.
function LinkAccordion({ link, onNavigate }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={rowClass}
      >
        {link.label}
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 transition-transform duration-500 ease-in-out ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <Collapse open={open}>
        <ul className="pb-3 pl-3">
          {link.children.map((child) => (
            <li key={child.href} className="border-l border-neutral-200">
              <Link
                href={child.href}
                onClick={onNavigate}
                className="block py-3 pl-4 text-[16px] font-normal text-neutral-800 transition-colors hover:text-black"
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      </Collapse>
    </div>
  );
}

export default function MobileMenu({ categories = [], links = [] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the sheet on route change (state adjusted during render, no effect).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={open ? "Close menu" : "Open menu"}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-neutral-900 transition-opacity hover:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 lg:hidden"
      >
        {/* Hamburger turns into a cross while the menu is open */}
        <Menu
          className={`absolute h-6 w-6 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
            open ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          }`}
          strokeWidth={1.75}
        />
        <X
          className={`absolute h-6 w-6 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
            open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          }`}
          strokeWidth={1.75}
        />
      </SheetTrigger>

      <SheetContent
        side="left"
        // Full-width slide from the edge (not a short nudge + fade). Opening
        // decelerates in; closing is quicker and accelerates out.
        className="flex w-[88vw] max-w-sm flex-col will-change-[transform,opacity] border-neutral-200 bg-white p-0 text-neutral-900 duration-600 ease-out data-ending-style:duration-500 data-ending-style:ease-in data-[side=left]:data-starting-style:-translate-x-full data-[side=left]:data-ending-style:-translate-x-full motion-reduce:transition-none"
        overlayClassName="bg-black/40 duration-600 ease-out data-ending-style:duration-500 supports-backdrop-filter:backdrop-blur-none"
      >
        <SheetHeader className="border-b border-neutral-200 px-6 py-4 text-left">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Link href="/" onClick={close} aria-label="Home">
            <Image
              width={1200}
              height={329}
              className="h-[48px] w-auto object-contain"
              src="/logo-natraj-v3.png"
              alt="Natraj Office Furniture logo"
            />
          </Link>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-6 py-2">
          {/* Rows settle in one after another while the panel slides. */}
          <div className="divide-y divide-neutral-200">
            <div
              className={staggerClass}
              style={{ animationDelay: `${STAGGER_START}ms` }}
            >
              <ProductsAccordion categories={categories} onNavigate={close} />
            </div>

            {links.map((link, i) => {
              const delay = {
                animationDelay: `${STAGGER_START + (i + 1) * STAGGER_STEP}ms`,
              };

              return link.children ? (
                <div key={link.label} className={staggerClass} style={delay}>
                  <LinkAccordion link={link} onNavigate={close} />
                </div>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={close}
                  className={`${rowClass} ${staggerClass}`}
                  style={delay}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-neutral-200 p-6">
          <Link
            href="/contact#enquiry"
            onClick={close}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-black px-5 py-3 type-button text-white transition-colors hover:bg-[#E87717] active:bg-[#C9620E]"
          >
            <MessageSquareQuote aria-hidden="true" className="h-5 w-5 animate-cal-ring [--cal-lift:-5px] group-hover:[animation-duration:1.3s] motion-reduce:animate-none" strokeWidth={2} />
            Get a Quote
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
