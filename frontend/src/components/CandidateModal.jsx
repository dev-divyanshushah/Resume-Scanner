import React from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  GraduationCap,
  Mail,
  Phone,
  X,
  XCircle,
} from 'lucide-react';

export default function CandidateModal({ candidate, onClose }) {
  if (!candidate) return null;

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(candidate, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidate.name.replace(/\s+/g, '_')}_talentwrk.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-taupe bg-alabaster p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-taupe pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-obsidian px-3 py-1 text-xs font-semibold text-alabaster">
                Rank #{candidate.rank}
              </span>
              <span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest">
                {candidate.match_score}% Match
              </span>
            </div>
            <h3 className="mt-3 text-2xl font-medium tracking-tight text-obsidian">
              {candidate.name}
            </h3>
            <p className="mt-0.5 text-sm text-stone">
              {candidate.current_role} · {candidate.filename}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-taupe bg-white p-2 text-stone transition-colors hover:border-obsidian hover:text-obsidian"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Metadata Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-taupe bg-white p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 text-xs text-obsidian">
            <Mail className="h-4 w-4 text-stone" />
            <span className="truncate">{candidate.email}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-obsidian">
            <Phone className="h-4 w-4 text-stone" />
            <span>{candidate.phone}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-obsidian">
            <Briefcase className="h-4 w-4 text-stone" />
            <span>Experience: {candidate.total_experience}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-obsidian">
            <GraduationCap className="h-4 w-4 text-stone" />
            <span className="truncate">
              {candidate.degree}
              {candidate.university ? ` · ${candidate.university}` : ''}
            </span>
          </div>
        </div>

        {/* Matched Highlights */}
        <div className="mt-6">
          <h4 className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
            Skill Alignment &amp; Normalization
          </h4>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-taupe bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-forest">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Matched ({candidate.matched_skills.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {candidate.matched_highlights?.length > 0 ? (
                  candidate.matched_highlights.map((h) => (
                    <span
                      key={h.required}
                      className="rounded-full bg-sage px-2.5 py-1 text-[11px] font-medium text-forest"
                    >
                      {h.required}
                      {h.matched_as.toLowerCase() !== h.required.toLowerCase()
                        ? ` (${h.matched_as})`
                        : ''}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone">None</span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-taupe bg-white p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-terracottaText">
                <XCircle className="h-3.5 w-3.5" />
                Missing ({candidate.missing_skills.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {candidate.missing_skills.length > 0 ? (
                  candidate.missing_skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-medium text-terracottaText"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-stone">All required skills matched</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* All Detected Skills */}
        {candidate.extracted_skills?.length > 0 && (
          <div className="mt-6">
            <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wideLabel text-stone">
              <Award className="h-3.5 w-3.5 text-bronze" />
              Additional Detected Competencies
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {candidate.extracted_skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-taupe bg-white px-2.5 py-0.5 text-[11px] text-stone"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Resume Excerpt */}
        <div className="mt-6">
          <h4 className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
            Extracted Resume Summary
          </h4>
          <pre className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-taupe bg-white p-4 font-sans text-xs leading-relaxed text-stone">
            {candidate.raw_preview || 'No text preview available.'}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-taupe pt-5">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 rounded-full border border-obsidian/20 bg-white px-5 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Profile JSON</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-obsidian px-6 py-2.5 text-xs font-medium text-alabaster transition-colors hover:bg-forest"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
