
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  Heart,
  ChevronDown,
  UserRound,
  LogIn,
  ShieldCheck,
} from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Explore Companions", href: "/companions" },
  { name: "How It Works", href: "/how-it-works" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-violet-600 text-white shadow-md shadow-blue-200">
            <Heart size={21} fill="white" />
          </div>

          <div className="leading-tight">
            <span className="block text-xl font-extrabold tracking-tight text-slate-900">
              Rental<span className="text-blue-600">GF</span>
              <span className="text-violet-600">BF</span>
            </span>
            <span className="text-[10px] font-medium tracking-wider text-slate-500">
              MEET. CONNECT. ENJOY.
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-blue-600"
          >
            <LogIn size={17} />
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        id="mobile-navigation"
        className={`overflow-hidden border-t border-slate-100 bg-white transition-all duration-300 lg:hidden ${
          isOpen
            ? "max-h-150 opacity-100"
            : "max-h-0 border-t-transparent opacity-0"
        }`}
      >
        <div className="space-y-1 px-4 pb-5 pt-3 sm:px-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={closeMenu}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-600"
            >
              {link.name}
              <ChevronDown
                size={16}
                className="-rotate-90 text-slate-400"
              />
            </Link>
          ))}

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            <Link
              href="/login"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <LogIn size={17} />
              Login
            </Link>

            <Link
              href="/register"
              onClick={closeMenu}
              className="flex items-center justify-center rounded-xl bg-lAinear-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-200"
            >
              Get Started
            </Link>
          </div>

          {/* Safety Notice */}
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-blue-50 p-3">
            <ShieldCheck size={19} className="shrink-0 text-blue-600" />
            <p className="text-xs leading-relaxed text-slate-600">
              A safe, respectful and non-sexual companionship platform for adults 18+.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
