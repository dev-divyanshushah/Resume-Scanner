"""
Resume parsing engine for TalentWrk.
Extracts contact details, normalized skills, experience duration, education, and role metadata
from PDF, DOCX, and TXT resumes without relying on deprecated NLP packages.
"""

from __future__ import annotations

import io
import re
from dataclasses import dataclass, field
from datetime import datetime
from typing import Dict, List, Optional, Set, Tuple

# Optional spaCy hook — degrades gracefully if not installed
try:
    import spacy  # type: ignore

    try:
        _NLP = spacy.load("en_core_web_sm")
    except Exception:
        _NLP = None
except ImportError:
    _NLP = None

# PDF extractors: prefer PyMuPDF (fitz), fall back to pypdf
try:
    import fitz  # type: ignore
except ImportError:
    fitz = None

try:
    from pypdf import PdfReader  # type: ignore
except ImportError:
    PdfReader = None

try:
    from docx import Document  # type: ignore
except ImportError:
    Document = None


# Canonical skill -> set of recognized synonyms / surface forms
SKILL_SYNONYMS: Dict[str, Set[str]] = {
    "Python": {"python", "py"},
    "JavaScript": {"javascript", "js", "ecmascript", "es6"},
    "TypeScript": {"typescript", "ts"},
    "React": {"react", "reactjs", "react.js"},
    "Next.js": {"next.js", "nextjs", "next"},
    "Vue.js": {"vue", "vuejs", "vue.js"},
    "Angular": {"angular", "angularjs"},
    "Node.js": {"node", "nodejs", "node.js"},
    "Express.js": {"express", "expressjs", "express.js"},
    "FastAPI": {"fastapi", "fast api"},
    "Django": {"django"},
    "Flask": {"flask"},
    "Java": {"java"},
    "Spring Boot": {"spring boot", "springboot", "spring"},
    "C++": {"c++", "cpp"},
    "C#": {"c#", "csharp"},
    ".NET": {".net", "dotnet", "asp.net"},
    "Go": {"golang", "go"},
    "Rust": {"rust"},
    "SQL": {"sql", "structured query language"},
    "PostgreSQL": {"postgresql", "postgres", "psql"},
    "MySQL": {"mysql"},
    "MongoDB": {"mongodb", "mongo"},
    "Redis": {"redis"},
    "GraphQL": {"graphql"},
    "REST API": {"rest", "restful", "rest api", "rest apis"},
    "Machine Learning": {"machine learning", "ml"},
    "Deep Learning": {"deep learning", "dl"},
    "Natural Language Processing": {"natural language processing", "nlp"},
    "Artificial Intelligence": {"artificial intelligence", "ai"},
    "Large Language Models": {"large language models", "llm", "llms"},
    "PyTorch": {"pytorch"},
    "TensorFlow": {"tensorflow", "tf"},
    "Scikit-Learn": {"scikit-learn", "sklearn", "scikit learn"},
    "Pandas": {"pandas"},
    "NumPy": {"numpy"},
    "Docker": {"docker"},
    "Kubernetes": {"kubernetes", "k8s"},
    "AWS": {"aws", "amazon web services"},
    "Google Cloud": {"gcp", "google cloud", "google cloud platform"},
    "Azure": {"azure", "microsoft azure"},
    "CI/CD": {"ci/cd", "cicd", "github actions", "jenkins"},
    "Git": {"git", "github", "gitlab"},
    "Tailwind CSS": {"tailwind", "tailwindcss", "tailwind css"},
    "HTML": {"html", "html5"},
    "CSS": {"css", "css3"},
    "Figma": {"figma"},
    "Linux": {"linux", "ubuntu"},
    "Terraform": {"terraform"},
}

# Build reverse lookup: lowercase alias -> canonical name
_ALIAS_TO_CANONICAL: Dict[str, str] = {}
for canonical, aliases in SKILL_SYNONYMS.items():
    _ALIAS_TO_CANONICAL[canonical.lower()] = canonical
    for alias in aliases:
        _ALIAS_TO_CANONICAL[alias.lower()] = canonical

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(
    r"(?:(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{2,4}\)?[\s\-.]?)?\d{3,5}[\s\-.]?\d{4,5})"
)

MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

DATE_RANGE_RE = re.compile(
    r"(?P<m1>[A-Za-z]{3,9}\s+)?(?P<y1>(?:19|20)\d{2})\s*[-–—to]+\s*"
    r"(?P<end>(?:(?P<m2>[A-Za-z]{3,9}\s+)?(?P<y2>(?:19|20)\d{2}))|present|current|now|till\s+date)",
    re.IGNORECASE,
)

EXPLICIT_YEARS_RE = re.compile(
    r"(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:experience|exp|working)",
    re.IGNORECASE,
)

DEGREE_PATTERNS = [
    re.compile(
        r"\b(Ph\.?D\.?|Doctor of Philosophy|M\.?Tech\.?|M\.?S\.?|M\.?Sc\.?|MBA|M\.?E\.?|"
        r"Master(?:'s)?(?:\s+of\s+[A-Za-z\s]+)?|B\.?Tech\.?|B\.?E\.?|B\.?S\.?|B\.?Sc\.?|"
        r"Bachelor(?:'s)?(?:\s+of\s+[A-Za-z\s]+)?)\b",
        re.IGNORECASE,
    )
]

UNIVERSITY_RE = re.compile(
    r"([A-Z][A-Za-z0-9&.,'\-\s]{2,60}?(?:University|Institute of Technology|College|IIT|NIT|IIIT|MIT|Stanford|Berkeley|School of [A-Za-z\s]+))",
)

ROLE_KEYWORDS_RE = re.compile(
    r"\b(Software Engineer|Senior Software Engineer|Full[- ]Stack (?:Developer|Engineer)|"
    r"Frontend (?:Developer|Engineer)|Backend (?:Developer|Engineer)|"
    r"Data Scientist|Machine Learning Engineer|AI Engineer|ML Engineer|"
    r"DevOps Engineer|Cloud Architect|Product Manager|UI/UX Designer|"
    r"Tech Lead|Engineering Manager|Data Analyst|Systems Engineer|Research Scientist|"
    r"Intern|Developer|Architect|Consultant)\b",
    re.IGNORECASE,
)

HEADER_STOPWORDS = {
    "resume", "curriculum vitae", "cv", "profile", "summary", "experience",
    "education", "skills", "contact", "projects", "certifications", "linkedin", "github",
}


@dataclass
class ParsedResume:
    filename: str
    name: str
    email: str
    phone: str
    total_experience: str
    total_experience_years: float
    degree: str
    university: str
    current_role: str
    extracted_skills: List[str] = field(default_factory=list)
    raw_text: str = ""
    raw_preview: str = ""


def extract_text_from_bytes(filename: str, content: bytes) -> str:
    """Extract plain text from PDF, DOCX, or TXT bytes."""
    lower = filename.lower()
    if lower.endswith(".pdf"):
        text = _extract_pdf(content)
    elif lower.endswith(".docx"):
        text = _extract_docx(content)
    else:
        try:
            text = content.decode("utf-8")
        except UnicodeDecodeError:
            text = content.decode("latin-1", errors="ignore")

    # Normalize whitespace while keeping line breaks for header heuristics
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.splitlines()]
    return "\n".join(line for line in lines if line)


def _extract_pdf(content: bytes) -> str:
    if fitz is not None:
        doc = fitz.open(stream=content, filetype="pdf")
        try:
            return "\n".join(page.get_text("text") for page in doc)
        finally:
            doc.close()
    if PdfReader is not None:
        reader = PdfReader(io.BytesIO(content))
        return "\n".join((page.extract_text() or "") for page in reader.pages)
    raise RuntimeError("No PDF parser available. Install pymupdf or pypdf.")


def _extract_docx(content: bytes) -> str:
    if Document is None:
        raise RuntimeError("python-docx is not installed.")
    doc = Document(io.BytesIO(content))
    parts: List[str] = [p.text for p in doc.paragraphs if p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                parts.append(row_text)
    return "\n".join(parts)


def build_skill_pattern(term: str) -> re.Pattern:
    """
    Build a boundary-safe case-insensitive regex for a skill term.
    Handles symbols like C++, C#, .NET, Node.js where \\b fails.
    """
    escaped = re.escape(term.strip())
    return re.compile(rf"(?<![A-Za-z0-9_]){escaped}(?![A-Za-z0-9_])", re.IGNORECASE)


def get_skill_variants(skill_name: str) -> Set[str]:
    """Return all normalized aliases/synonyms for a given skill name."""
    key = skill_name.strip().lower()
    canonical = _ALIAS_TO_CANONICAL.get(key)
    if canonical:
        return {canonical.lower(), *SKILL_SYNONYMS[canonical]}
    return {key}


def skill_matches_text(skill_name: str, text: str) -> Optional[str]:
    """Return the matched surface form if skill_name (or a synonym) appears in text."""
    for variant in sorted(get_skill_variants(skill_name), key=len, reverse=True):
        match = build_skill_pattern(variant).search(text)
        if match:
            return match.group(0)
    return None


def extract_known_skills(text: str) -> List[str]:
    """Extract all canonical skills from SKILL_SYNONYMS present in text."""
    found: List[str] = []
    for canonical in SKILL_SYNONYMS:
        if skill_matches_text(canonical, text):
            found.append(canonical)
    return found


def extract_email(text: str) -> str:
    match = EMAIL_RE.search(text)
    return match.group(0) if match else ""


def extract_phone(text: str) -> str:
    for match in PHONE_RE.finditer(text):
        digits = re.sub(r"\D", "", match.group(0))
        if 10 <= len(digits) <= 13:
            return match.group(0).strip()
    return ""


def extract_name(text: str, filename: str) -> str:
    """Extract candidate name using header heuristics with optional spaCy PERSON fallback."""
    lines = [line.strip() for line in text.splitlines() if line.strip()][:8]
    for line in lines:
        if EMAIL_RE.search(line) or "http" in line.lower() or "linkedin" in line.lower():
            continue
        cleaned = re.sub(r"[|•·/].*$", "", line).strip()
        words = cleaned.split()
        if 2 <= len(words) <= 4:
            lower_line = cleaned.lower()
            if any(sw in lower_line for sw in HEADER_STOPWORDS):
                continue
            if all(re.match(r"^[A-Za-z.\-']+$", w) for w in words):
                return cleaned.title() if cleaned.isupper() else cleaned

    if _NLP is not None:
        doc = _NLP("\n".join(lines))
        for ent in doc.ents:
            if ent.label_ == "PERSON" and 2 <= len(ent.text.split()) <= 4:
                return ent.text.strip()

    # Graceful fallback from filename
    stem = re.sub(r"\.[^.]+$", "", filename)
    stem = re.sub(r"[_\-]+", " ", stem).strip()
    return stem.title() if stem else "Candidate"


def extract_experience_years(text: str) -> Tuple[float, str]:
    """Estimate total years of experience from date ranges and explicit mentions."""
    now = datetime.now()
    intervals: List[Tuple[int, int]] = []

    for m in DATE_RANGE_RE.finditer(text):
        y1 = int(m.group("y1"))
        m1_str = (m.group("m1") or "").strip().lower()
        m1 = MONTH_MAP.get(m1_str, 1)

        if m.group("y2"):
            y2 = int(m.group("y2"))
            m2_str = (m.group("m2") or "").strip().lower()
            m2 = MONTH_MAP.get(m2_str, 12)
        else:
            y2, m2 = now.year, now.month

        start_idx = y1 * 12 + m1
        end_idx = y2 * 12 + m2
        if 1980 * 12 <= start_idx <= end_idx <= (now.year + 1) * 12:
            # Ignore very short < 1 month or education-like exact 4-year gaps? Keep all valid work spans
            intervals.append((start_idx, max(end_idx, start_idx + 1)))

    merged_months = 0
    if intervals:
        intervals.sort()
        cur_s, cur_e = intervals[0]
        for s, e in intervals[1:]:
            if s <= cur_e:
                cur_e = max(cur_e, e)
            else:
                merged_months += cur_e - cur_s
                cur_s, cur_e = s, e
        merged_months += cur_e - cur_s

    range_years = round(merged_months / 12.0, 1)

    explicit_years = 0.0
    for m in EXPLICIT_YEARS_RE.finditer(text):
        val = float(m.group(1))
        if val <= 45:
            explicit_years = max(explicit_years, val)

    best_years = max(explicit_years, range_years)
    if best_years <= 0:
        return 0.0, "Not specified"
    if best_years.is_integer():
        return best_years, f"{int(best_years)} yrs"
    return best_years, f"{best_years:.1f} yrs"


def extract_education(text: str) -> Tuple[str, str]:
    degree = ""
    for pat in DEGREE_PATTERNS:
        m = pat.search(text)
        if m:
            degree = re.sub(r"\s+", " ", m.group(0)).strip()
            break

    university = ""
    u_match = UNIVERSITY_RE.search(text)
    if u_match:
        university = re.sub(r"\s+", " ", u_match.group(1)).strip(" ,.-")

    return degree or "Not specified", university


def extract_current_role(text: str) -> str:
    lines = text.splitlines()[:25]
    snippet = "\n".join(lines)
    m = ROLE_KEYWORDS_RE.search(snippet)
    if m:
        return m.group(0).strip()
    m_full = ROLE_KEYWORDS_RE.search(text)
    return m_full.group(0).strip() if m_full else "Not specified"


def parse_resume(filename: str, content: bytes) -> ParsedResume:
    """Parse a single resume file into structured candidate metadata."""
    text = extract_text_from_bytes(filename, content)
    name = extract_name(text, filename)
    email = extract_email(text)
    phone = extract_phone(text)
    exp_years, exp_label = extract_experience_years(text)
    degree, university = extract_education(text)
    current_role = extract_current_role(text)
    extracted_skills = extract_known_skills(text)

    preview = text[:1400].strip()
    if len(text) > 1400:
        preview += "\n..."

    return ParsedResume(
        filename=filename,
        name=name,
        email=email or "Not provided",
        phone=phone or "Not provided",
        total_experience=exp_label,
        total_experience_years=exp_years,
        degree=degree,
        university=university,
        current_role=current_role,
        extracted_skills=extracted_skills,
        raw_text=text,
        raw_preview=preview,
    )
