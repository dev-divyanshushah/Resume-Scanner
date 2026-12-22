import React from 'react';
import { ArrowDownRight, CheckCircle2, Sparkles } from 'lucide-react';

export default function HeroSection({ onScrollToScanner, onLoadDemo }) {
  return (
    <section className="relative overflow-hidden border-b border-taupe bg-alabaster">
      <div className="editorial-grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:px-10 lg:py-28">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-7">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-taupe bg-white px-4 py-1.5 text-[11px] font-medium uppercase tracking-wideLabel text-stone">
            <span className="h-1.5 w-1.5 rounded-full bg-forest" />
            NLP Resume Intelligence
          </div>

          <h1 className="text-5xl font-light tracking-editorial text-obsidian sm:text-6xl lg:text-7xl">
            Hire,{' '}
            <span className="font-serif italic text-forest">your way.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-stone sm:text-lg">
            Effortless, transparent skill-based resume ranking. Define your
            must-have and nice-to-have competencies, drop in candidate CVs, and
            surface your highest-fit shortlist in seconds.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onScrollToScanner}
              className="inline-flex items-center gap-3 rounded-full bg-obsidian px-7 py-3.5 text-xs font-medium uppercase tracking-wideLabel text-alabaster transition-all hover:bg-forest"
            >
              <span>Launch Scanner</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-2 rounded-full border border-obsidian/20 bg-white px-6 py-3.5 text-xs font-medium uppercase tracking-wideLabel text-obsidian transition-colors hover:border-obsidian"
            >
              <Sparkles className="h-3.5 w-3.5 text-bronze" />
              <span>Try Sample Cohort</span>
            </button>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-taupe pt-8">
            <div>
              <p className="text-2xl font-medium tracking-tight text-obsidian">2× / 1×</p>
              <p className="mt-1 text-xs text-stone">Weighted Priority Scoring</p>
            </div>
            <div>
              <p className="text-2xl font-medium tracking-tight text-obsidian">30+</p>
              <p className="mt-1 text-xs text-stone">Normalized Skill Synonyms</p>
            </div>
            <div>
              <p className="text-2xl font-medium tracking-tight text-obsidian">PDF · DOCX</p>
              <p className="mt-1 text-xs text-stone">Multi-format Parsing</p>
            </div>
          </div>
        </div>

        {/* Right Architectural / Editorial Card Preview */}
        <div className="lg:col-span-5">
          <div className="relative rounded-2xl border border-taupe bg-white p-7 shadow-[0_24px_60px_-24px_rgba(26,26,26,0.12)]">
            <div className="flex items-center justify-between border-b border-taupe pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                  Live Shortlist Preview
                </p>
                <p className="mt-1 text-sm font-medium text-obsidian">
                  Senior Full-Stack Engineer
                </p>
              </div>
              <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-semibold text-forest">
                Sorted Best → Worst
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              {[
                {
                  rank: '#1',
                  name: 'Aarav Mehta',
                  role: 'Senior Software Engineer · 6.5 yrs',
                  score: 100,
                  skills: ['Python', 'React', 'TypeScript', 'FastAPI'],
                },
                {
                  rank: '#2',
                  name: 'Elena Rostova',
                  role: 'Full-Stack Developer · 5 yrs',
                  score: 88.9,
                  skills: ['Python', 'ReactJS', 'TS', 'PostgreSQL'],
                },
                {
                  rank: '#3',
                  name: 'Maya Lin',
                  role: 'Backend Engineer · 4 yrs',
                  score: 66.7,
                  skills: ['Python', 'FastAPI', 'Docker'],
                },
              ].map((item, index) => (
                <div
                  key={item.name}
                  className={`rounded-xl border p-4 transition-all ${
                    index === 0
                      ? 'border-forest/30 bg-sage/40'
                      : 'border-taupe bg-alabaster/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-obsidian text-xs font-semibold text-alabaster">
                        {item.rank}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-obsidian">{item.name}</p>
                        <p className="text-xs text-stone">{item.role}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-forest">
                      {item.score}%
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-taupe">
                    <div
                      className="h-full rounded-full bg-forest"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-obsidian ring-1 ring-taupe"
                      >
                        <CheckCircle2 className="h-2.5 w-2.5 text-forest" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
