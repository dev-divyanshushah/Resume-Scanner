import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function Navbar({ onScrollToScanner }) {
  return (
    <header className="sticky top-0 z-40 border-b border-taupe/80 bg-alabaster/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        {/* Brand Logo */}
        <a href="#" className="group flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-xs font-semibold tracking-wider text-alabaster transition-colors group-hover:bg-forest">
            TW
          </span>
          <span className="text-lg font-semibold tracking-tight text-obsidian">
            Talent<span className="font-light text-stone">Wrk</span>
          </span>
        </a>

        {/* Centered Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <a
            href="#scanner"
            className="text-xs font-medium uppercase tracking-wideLabel text-stone transition-colors hover:text-obsidian"
          >
            Scanner
          </a>
          <a
            href="#shortlist"
            className="text-xs font-medium uppercase tracking-wideLabel text-stone transition-colors hover:text-obsidian"
          >
            Shortlist
          </a>
          <a
            href="#how-it-works"
            className="text-xs font-medium uppercase tracking-wideLabel text-stone transition-colors hover:text-obsidian"
          >
            How It Works
          </a>
          <a
            href="#analytics"
            className="text-xs font-medium uppercase tracking-wideLabel text-stone transition-colors hover:text-obsidian"
          >
            Analytics
          </a>
        </nav>

        {/* High-contrast Pill CTA */}
        <button
          type="button"
          onClick={onScrollToScanner}
          className="inline-flex items-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-xs font-medium uppercase tracking-wideLabel text-alabaster transition-all hover:bg-forest active:scale-[0.98]"
        >
          <span>Scan Resumes</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
