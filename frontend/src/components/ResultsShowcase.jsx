import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Download,
  Eye,
  GraduationCap,
  Mail,
  Phone,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import CandidateModal from './CandidateModal';

export default function ResultsShowcase({
  candidates,
  roleTitle,
  engineMode,
  isScanning,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((c) => {
      if (c.match_score < minScore) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.current_role.toLowerCase().includes(q) ||
        c.matched_skills.some((s) => s.toLowerCase().includes(q)) ||
        c.extracted_skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [candidates, searchQuery, minScore]);

  const analytics = useMemo(() => {
    if (!candidates.length) {
      return { total: 0, topScore: 0, avgScore: 0, qualified: 0 };
    }
    const total = candidates.length;
    const topScore = candidates[0].match_score;
    const avgScore =
      Math.round(
        (candidates.reduce((acc, c) => acc + c.match_score, 0) / total) * 10
      ) / 10;
    const qualified = candidates.filter((c) => c.match_score >= 70).length;
    return { total, topScore, avgScore, qualified };
  }, [candidates]);

  const handleExportCsv = () => {
    if (!filteredCandidates.length) return;
    const headers = [
      'Rank',
      'Name',
      'Match Score (%)',
      'Role',
      'Experience',
      'Degree',
      'Email',
      'Phone',
      'Matched Skills',
      'Missing Skills',
      'Filename',
    ];
    const rows = filteredCandidates.map((c) => [
      c.rank,
      `"${c.name.replace(/"/g, '""')}"`,
      c.match_score,
      `"${c.current_role.replace(/"/g, '""')}"`,
      `"${c.total_experience}"`,
      `"${c.degree.replace(/"/g, '""')}"`,
      `"${c.email}"`,
      `"${c.phone}"`,
      `"${c.matched_skills.join(', ')}"`,
      `"${c.missing_skills.join(', ')}"`,
      `"${c.filename}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'talentwrk_ranked_shortlist.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="shortlist" className="border-b border-taupe bg-alabaster py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-taupe pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
              02 · Ranked Shortlist
            </p>
            <h2 className="mt-2 text-3xl font-light tracking-editorial text-obsidian sm:text-4xl">
              Candidates, built around{' '}
              <span className="font-serif italic text-forest">
                {roleTitle ? roleTitle : 'your role'}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {engineMode && (
              <span className="rounded-full border border-taupe bg-white px-3.5 py-1.5 text-[11px] font-medium text-stone">
                Engine: {engineMode}
              </span>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!filteredCandidates.length}
              className="inline-flex items-center gap-2 rounded-full border border-obsidian/20 bg-white px-5 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Analytics Strip */}
        <div
          id="analytics"
          className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {[
            { label: 'Resumes Scanned', value: analytics.total },
            { label: 'Highest Match', value: `${analytics.topScore}%` },
            { label: 'Cohort Average', value: `${analytics.avgScore}%` },
            { label: 'Qualified (≥ 70%)', value: analytics.qualified },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-taupe bg-white px-5 py-4"
            >
              <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                {stat.label}
              </p>
              <p className="mt-1.5 text-2xl font-medium tracking-tight text-obsidian">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-taupe bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by candidate name, role, or skill..."
              className="w-full rounded-xl border border-taupe bg-alabaster/60 py-2.5 pl-10 pr-4 text-sm text-obsidian placeholder:text-stone/60 focus:border-forest focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-4 w-4 text-stone" />
            <label className="text-xs font-medium text-stone whitespace-nowrap">
              Min Match: <span className="text-obsidian">{minScore}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="90"
              step="10"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-28 accent-forest"
            />
          </div>
        </div>

        {/* Loading Skeletons */}
        {isScanning && (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-2xl border border-taupe bg-white/80 p-6"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isScanning && candidates.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-taupe bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-obsidian">
              No ranked candidates yet
            </p>
            <p className="mt-1.5 text-sm text-stone">
              Upload resumes above or click &ldquo;Load Sample Resumes&rdquo; to
              see instant skill-based ranking.
            </p>
          </div>
        )}

        {/* Ranked Candidate Cards */}
        {!isScanning && filteredCandidates.length > 0 && (
          <div className="mt-8 space-y-4">
            {filteredCandidates.map((candidate) => (
              <article
                key={`${candidate.filename}-${candidate.rank}`}
                className="group rounded-2xl border border-taupe bg-white p-6 transition-all hover:border-obsidian/30 hover:shadow-[0_16px_40px_-24px_rgba(26,26,26,0.14)]"
              >
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  {/* Left: Rank + Identity */}
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        candidate.rank === 1
                          ? 'bg-forest text-alabaster'
                          : 'bg-obsidian text-alabaster'
                      }`}
                    >
                      #{candidate.rank}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-lg font-semibold text-obsidian">
                          {candidate.name}
                        </h3>
                        <span className="rounded-full border border-taupe bg-alabaster px-2.5 py-0.5 text-[11px] font-medium text-stone">
                          {candidate.current_role}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" />
                          {candidate.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          {candidate.phone}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="h-3.5 w-3.5" />
                          {candidate.total_experience}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {candidate.degree}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Score + Inspect Button */}
                  <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-6 lg:min-w-[260px] lg:justify-end">
                    <div className="w-full sm:w-40">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs font-medium text-stone">
                          Match Score
                        </span>
                        <span className="text-lg font-semibold text-forest">
                          {candidate.match_score}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-taupe">
                        <div
                          className="h-full rounded-full bg-forest transition-all duration-500"
                          style={{ width: `${candidate.match_score}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedCandidate(candidate)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-taupe bg-alabaster px-4 py-2 text-xs font-medium text-obsidian transition-colors hover:border-obsidian hover:bg-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Inspect</span>
                    </button>
                  </div>
                </div>

                {/* Skills Row */}
                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-taupe/70 pt-4 md:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                      Matched Skills ({candidate.matched_skills.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {candidate.matched_skills.length > 0 ? (
                        candidate.matched_skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-[11px] font-medium text-forest"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone">No required skills matched</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                      Missing Skills ({candidate.missing_skills.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {candidate.missing_skills.length > 0 ? (
                        candidate.missing_skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-medium text-terracottaText"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs font-medium text-forest">
                          100% skill coverage
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <CandidateModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
    </section>
  );
}
