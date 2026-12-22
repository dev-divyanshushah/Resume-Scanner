import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-obsidian text-alabaster">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-10 border-b border-white/15 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-alabaster text-xs font-semibold text-obsidian">
                TW
              </span>
              <span className="text-lg font-semibold tracking-tight">
                Talent<span className="font-light text-white/60">Wrk</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              Editorial precision for modern hiring teams. Automated resume
              parsing, skill normalization, and weighted candidate ranking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wideLabel text-white/45">
                Platform
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <a href="#scanner" className="hover:text-white">
                    Scanner
                  </a>
                </li>
                <li>
                  <a href="#shortlist" className="hover:text-white">
                    Shortlist
                  </a>
                </li>
                <li>
                  <a href="#analytics" className="hover:text-white">
                    Analytics
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wideLabel text-white/45">
                Resources
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <a href="#how-it-works" className="hover:text-white">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-white">
                    Scoring Model
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wideLabel text-white/45">
                Governance
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <a href="#scanner" className="hover:text-white">
                    Privacy
                  </a>
                </li>
                <li>
                  <span className="text-white/50">Local-First Processing</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} TalentWrk. Designed with editorial clarity.</p>
          <p>FastAPI · React · Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
