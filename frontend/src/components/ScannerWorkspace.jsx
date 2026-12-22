import React, { useRef, useState } from 'react';
import {
  FileText,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';

const QUICK_PRESETS = ['Python', 'React', 'TypeScript', 'Node.js', 'AWS', 'Kubernetes', 'SQL', 'Machine Learning'];

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ScannerWorkspace({
  skills,
  setSkills,
  files,
  setFiles,
  roleTitle,
  setRoleTitle,
  minExperience,
  setMinExperience,
  isScanning,
  scanStep,
  error,
  onAnalyze,
  onLoadSamples,
}) {
  const [skillInput, setSkillInput] = useState('');
  const [defaultPriority, setDefaultPriority] = useState('must');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const addSkillsFromString = (raw) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;

    setSkills((prev) => {
      const existing = new Set(prev.map((p) => p.name.toLowerCase()));
      const additions = [];
      for (const name of parts) {
        if (!existing.has(name.toLowerCase())) {
          existing.add(name.toLowerCase());
          additions.push({ name, priority: defaultPriority });
        }
      }
      return [...prev, ...additions];
    });
    setSkillInput('');
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkillsFromString(skillInput);
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted.includes(',')) {
      e.preventDefault();
      addSkillsFromString(pasted);
    }
  };

  const toggleSkillPriority = (index) => {
    setSkills((prev) =>
      prev.map((s, idx) =>
        idx === index
          ? { ...s, priority: s.priority === 'must' ? 'nice' : 'must' }
          : s
      )
    );
  };

  const removeSkill = (index) => {
    setSkills((prev) => prev.filter((_, idx) => idx !== index));
  };

  const appendFiles = (fileList) => {
    const valid = Array.from(fileList).filter((f) =>
      /\.(pdf|docx|txt)$/i.test(f.name)
    );
    if (!valid.length) return;
    setFiles((prev) => {
      const map = new Map(prev.map((f) => [`${f.name}-${f.size}`, f]));
      for (const f of valid) {
        map.set(`${f.name}-${f.size}`, f);
      }
      return Array.from(map.values());
    });
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      appendFiles(e.dataTransfer.files);
    }
  };

  return (
    <section id="scanner" className="border-b border-taupe bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Editorial Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-taupe pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wideLabel text-stone">
              01 · Workspace
            </p>
            <h2 className="mt-2 text-3xl font-light tracking-editorial text-obsidian sm:text-4xl">
              Configure role &amp; upload resumes
            </h2>
          </div>

          <button
            type="button"
            onClick={onLoadSamples}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-taupe bg-alabaster px-4 py-2 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
          >
            <Sparkles className="h-3.5 w-3.5 text-bronze" />
            <span>Load Sample Resumes</span>
          </button>
        </div>

        {/* Split Minimalist Layout */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Required Skills & Role Filters */}
          <div className="rounded-2xl border border-taupe bg-alabaster/70 p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-obsidian">
                Required Skills
              </h3>
              <span className="text-xs text-stone">
                Click pill to toggle priority
              </span>
            </div>

            {/* Optional Role & Experience Filters */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                  Role Title (Optional)
                </label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g. Senior Full-Stack Engineer"
                  className="mt-1.5 w-full rounded-xl border border-taupe bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone/60 focus:border-forest focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                  Min. Experience (Years)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={minExperience}
                  onChange={(e) => setMinExperience(e.target.value)}
                  placeholder="e.g. 2"
                  className="mt-1.5 w-full rounded-xl border border-taupe bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone/60 focus:border-forest focus:outline-none"
                />
              </div>
            </div>

            {/* Skill Input + Priority Selector */}
            <div className="mt-5">
              <label className="block text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                Add or Paste Comma-Separated Skills
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  onPaste={handlePaste}
                  placeholder="Type a skill (e.g. Python, React, Docker)..."
                  className="flex-1 rounded-xl border border-taupe bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-stone/60 focus:border-forest focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={defaultPriority}
                    onChange={(e) => setDefaultPriority(e.target.value)}
                    className="rounded-xl border border-taupe bg-white px-3 py-2.5 text-xs font-medium text-obsidian focus:border-forest focus:outline-none"
                  >
                    <option value="must">Must-Have (2×)</option>
                    <option value="nice">Nice-to-Have (1×)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => addSkillsFromString(skillInput)}
                    className="inline-flex items-center justify-center rounded-xl bg-obsidian px-4 py-2.5 text-xs font-medium text-alabaster transition-colors hover:bg-forest"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Skill Pills */}
            <div className="mt-5 min-h-[96px] rounded-xl border border-taupe bg-white p-4">
              {skills.length === 0 ? (
                <p className="text-xs text-stone">
                  No skills added yet. Type above or pick from quick presets below.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, idx) => {
                    const isMust = skill.priority === 'must';
                    return (
                      <div
                        key={`${skill.name}-${idx}`}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                          isMust
                            ? 'border-forest/30 bg-sage text-forest'
                            : 'border-taupe bg-alabaster text-stone'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSkillPriority(idx)}
                          title="Click to switch Must-Have / Nice-to-Have"
                          className="flex items-center gap-1.5"
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isMust ? 'bg-forest' : 'bg-bronze'
                            }`}
                          />
                          <span>{skill.name}</span>
                          <span className="text-[10px] opacity-75">
                            {isMust ? 'MUST' : 'NICE'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSkill(idx)}
                          className="ml-0.5 rounded-full p-0.5 hover:bg-black/10"
                          aria-label={`Remove ${skill.name}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Presets */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-medium uppercase tracking-wideLabel text-stone">
                Quick add:
              </span>
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addSkillsFromString(preset)}
                  className="rounded-full border border-taupe bg-white px-2.5 py-1 text-[11px] text-stone transition-colors hover:border-obsidian hover:text-obsidian"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Resume Dropzone */}
          <div className="flex flex-col justify-between rounded-2xl border border-taupe bg-alabaster/70 p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-obsidian">
                  Candidate Resumes
                </h3>
                <span className="text-xs text-stone">
                  {files.length} {files.length === 1 ? 'file' : 'files'} queued
                </span>
              </div>

              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    fileInputRef.current?.click();
                  }
                }}
                className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-all ${
                  isDragging
                    ? 'border-forest bg-sage/40'
                    : 'border-stone/40 bg-white hover:border-obsidian'
                }`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-alabaster text-obsidian ring-1 ring-taupe">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <p className="mt-4 text-sm font-medium text-obsidian">
                  Drop resumes here, or{' '}
                  <span className="underline decoration-bronze underline-offset-4">
                    browse files
                  </span>
                </p>
                <p className="mt-1 text-xs text-stone">
                  Supports .PDF, .DOCX, and .TXT · Multiple files allowed
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => appendFiles(e.target.files)}
                  className="hidden"
                />
              </div>

              {/* Uploaded File Pills */}
              {files.length > 0 && (
                <div className="mt-5 max-h-48 space-y-2 overflow-y-auto pr-1">
                  {files.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-taupe bg-white px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <FileText className="h-4 w-4 shrink-0 text-forest" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-obsidian">
                            {file.name}
                          </p>
                          <p className="text-[11px] text-stone">
                            {formatBytes(file.size)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="rounded-lg p-1.5 text-stone transition-colors hover:bg-terracotta hover:text-terracottaText"
                        aria-label={`Remove ${file.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Error & Primary Action Button */}
            <div className="mt-6">
              {error && (
                <p className="mb-3 rounded-xl border border-terracottaText/20 bg-terracotta px-4 py-2.5 text-xs text-terracottaText">
                  {error}
                </p>
              )}

              {isScanning ? (
                <div className="rounded-xl border border-taupe bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-obsidian">
                    <span className="flex items-center gap-2">
                      <Layers className="h-4 w-4 animate-pulse text-forest" />
                      {scanStep || 'Analyzing resumes...'}
                    </span>
                    <span className="text-stone">Processing</span>
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-taupe">
                    <div className="h-full w-2/3 animate-pulse rounded-full bg-forest" />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onAnalyze}
                  disabled={files.length === 0 || skills.length === 0}
                  className="w-full rounded-full bg-obsidian py-4 text-xs font-medium uppercase tracking-wideLabel text-alabaster transition-all hover:bg-forest disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Analyze &amp; Rank Candidates
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
