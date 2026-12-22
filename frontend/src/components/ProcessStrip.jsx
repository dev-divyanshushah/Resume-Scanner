import React from 'react';
import { FileSearch, GitMerge, Scale } from 'lucide-react';

const PILLARS = [
  {
    number: '01',
    icon: FileSearch,
    title: 'Automated Extraction',
    description:
      'Cleanly parses multi-page PDFs, DOCX files, and plain text resumes—extracting contact details, education, and experience spans without brittle templates.',
  },
  {
    number: '02',
    icon: GitMerge,
    title: 'Smart Skill Normalization',
    description:
      'Boundary-safe matching reconciles synonyms automatically—recognizing JS as JavaScript, ML as Machine Learning, K8s as Kubernetes, and C# / .NET accurately.',
  },
  {
    number: '03',
    icon: Scale,
    title: 'Transparent Ranking',
    description:
      'Must-Have competencies carry 2× weight over Nice-to-Have skills, with deterministic tie-breaking by matched skill count and total experience.',
  },
];

export default function ProcessStrip() {
  return (
    <section id="how-it-works" className="border-b border-taupe bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
            03 · Methodology
          </p>
          <h2 className="mt-2 text-3xl font-light tracking-editorial text-obsidian sm:text-4xl">
            Integrate the next gen of{' '}
            <span className="font-serif italic text-forest">talent selection.</span>
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.number}
                className="flex flex-col justify-between rounded-2xl border border-taupe bg-alabaster/60 p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium tracking-wideLabel text-bronze">
                      {item.number}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-taupe bg-white text-forest">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-obsidian">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
