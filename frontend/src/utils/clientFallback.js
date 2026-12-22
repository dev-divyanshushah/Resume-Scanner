/**
 * Client-side fallback parser/scorer mirroring backend/parser.py and backend/scorer.py.
 * Used automatically only when the FastAPI backend is unreachable (e.g., offline preview),
 * so users can still test the full TalentWrk experience in one click.
 */

const SKILL_SYNONYMS = {
  Python: ['python', 'py'],
  JavaScript: ['javascript', 'js', 'ecmascript', 'es6'],
  TypeScript: ['typescript', 'ts'],
  React: ['react', 'reactjs', 'react.js'],
  'Next.js': ['next.js', 'nextjs', 'next'],
  'Vue.js': ['vue', 'vuejs', 'vue.js'],
  Angular: ['angular', 'angularjs'],
  'Node.js': ['node', 'nodejs', 'node.js'],
  FastAPI: ['fastapi', 'fast api'],
  Django: ['django'],
  Flask: ['flask'],
  Java: ['java'],
  'C++': ['c++', 'cpp'],
  'C#': ['c#', 'csharp'],
  '.NET': ['.net', 'dotnet', 'asp.net'],
  Go: ['golang', 'go'],
  SQL: ['sql', 'structured query language'],
  PostgreSQL: ['postgresql', 'postgres', 'psql'],
  MongoDB: ['mongodb', 'mongo'],
  Redis: ['redis'],
  GraphQL: ['graphql'],
  'REST API': ['rest', 'restful', 'rest api', 'rest apis'],
  'Machine Learning': ['machine learning', 'ml'],
  'Deep Learning': ['deep learning', 'dl'],
  'Natural Language Processing': ['natural language processing', 'nlp'],
  Docker: ['docker'],
  Kubernetes: ['kubernetes', 'k8s'],
  AWS: ['aws', 'amazon web services'],
  'Tailwind CSS': ['tailwind', 'tailwindcss', 'tailwind css'],
  Git: ['git', 'github', 'gitlab'],
  Figma: ['figma'],
  Linux: ['linux', 'ubuntu'],
  Terraform: ['terraform'],
};

const ALIAS_TO_CANONICAL = {};
for (const [canonical, aliases] of Object.entries(SKILL_SYNONYMS)) {
  ALIAS_TO_CANONICAL[canonical.toLowerCase()] = canonical;
  for (const a of aliases) {
    ALIAS_TO_CANONICAL[a.toLowerCase()] = canonical;
  }
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchSkillInText(skillName, text) {
  const key = skillName.trim().toLowerCase();
  const canonical = ALIAS_TO_CANONICAL[key];
  const variants = canonical
    ? [canonical.toLowerCase(), ...SKILL_SYNONYMS[canonical]]
    : [key];
  variants.sort((a, b) => b.length - a.length);

  for (const v of variants) {
    const re = new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(v)}(?![A-Za-z0-9_])`, 'i');
    const m = text.match(re);
    if (m) return m[0];
  }
  return null;
}

export async function runLocalFallbackScan(files, requiredSkills) {
  const results = [];

  for (const file of files) {
    let text = '';
    if (file.name.toLowerCase().endsWith('.txt')) {
      text = await file.text();
    } else {
      text = `Binary document (${file.name}). Start the FastAPI backend to parse PDF/DOCX text.`;
    }

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const name =
      lines[0] && lines[0].split(/\s+/).length <= 4 && !lines[0].includes('@')
        ? lines[0]
        : file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');

    const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
    const expMatch = text.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)/i);
    const degreeMatch = text.match(/\b(Ph\.?D\.?|M\.?Tech\.?|M\.?S\.?|MBA|B\.?Tech\.?|B\.?E\.?|B\.?S\.?)\b/i);
    const roleMatch = text.match(
      /\b(Senior Software Engineer|Full[- ]Stack (?:Developer|Engineer)|Frontend (?:Developer|Engineer)|Backend (?:Developer|Engineer)|Software Engineer|Junior Developer|ML Engineer|Data Scientist)\b/i
    );

    const expYears = expMatch ? parseFloat(expMatch[1]) : 0;

    const matchedSkills = [];
    const missingSkills = [];
    const matchedHighlights = [];
    let totalWeight = 0;
    let matchedWeight = 0;

    for (const req of requiredSkills) {
      const weight = req.priority === 'must' ? 2 : 1;
      totalWeight += weight;
      const surface = matchSkillInText(req.name, text);
      if (surface) {
        matchedWeight += weight;
        matchedSkills.push(req.name);
        matchedHighlights.push({
          required: req.name,
          matched_as: surface,
          priority: req.priority,
        });
      } else {
        missingSkills.push(req.name);
      }
    }

    const matchScore = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 1000) / 10 : 0;

    const extractedSkills = Object.keys(SKILL_SYNONYMS).filter((s) =>
      Boolean(matchSkillInText(s, text))
    );

    results.push({
      filename: file.name,
      name,
      email: emailMatch ? emailMatch[0] : 'Not provided',
      phone: phoneMatch ? phoneMatch[0].trim() : 'Not provided',
      total_experience: expYears > 0 ? `${expYears} yrs` : 'Not specified',
      total_experience_years: expYears,
      degree: degreeMatch ? degreeMatch[0] : 'Not specified',
      university: '',
      current_role: roleMatch ? roleMatch[0] : 'Not specified',
      match_score: matchScore,
      matched_skills: matchedSkills,
      missing_skills: missingSkills,
      extracted_skills: extractedSkills,
      matched_highlights: matchedHighlights,
      raw_preview: text.slice(0, 1400),
    });
  }

  results.sort((a, b) => {
    if (b.match_score !== a.match_score) return b.match_score - a.match_score;
    if (b.matched_skills.length !== a.matched_skills.length) {
      return b.matched_skills.length - a.matched_skills.length;
    }
    return b.total_experience_years - a.total_experience_years;
  });

  return results.map((c, idx) => ({ ...c, rank: idx + 1 }));
}
