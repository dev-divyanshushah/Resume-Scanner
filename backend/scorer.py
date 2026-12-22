"""
Weighted skill-matching and candidate ranking engine for TalentWrk.
"""

from __future__ import annotations

from typing import Any, Dict, List, Literal

from pydantic import BaseModel

from parser import ParsedResume, skill_matches_text


class RequiredSkill(BaseModel):
    name: str
    priority: Literal["must", "nice"] = "must"


def score_candidate(
    parsed: ParsedResume,
    required_skills: List[RequiredSkill],
) -> Dict[str, Any]:
    """
    Compute weighted match score against required skills.
    Must-have skills carry 2x weight; Nice-to-have skills carry 1x weight.
    """
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    matched_highlights: List[Dict[str, str]] = []

    total_weight = 0.0
    matched_weight = 0.0

    for req in required_skills:
        skill_name = req.name.strip()
        if not skill_name:
            continue
        weight = 2.0 if req.priority == "must" else 1.0
        total_weight += weight

        surface = skill_matches_text(skill_name, parsed.raw_text)
        if surface is not None:
            matched_weight += weight
            matched_skills.append(skill_name)
            matched_highlights.append(
                {
                    "required": skill_name,
                    "matched_as": surface,
                    "priority": req.priority,
                }
            )
        else:
            missing_skills.append(skill_name)

    if total_weight > 0:
        match_score = round((matched_weight / total_weight) * 100.0, 1)
    else:
        match_score = 0.0

    return {
        "filename": parsed.filename,
        "name": parsed.name,
        "email": parsed.email,
        "phone": parsed.phone,
        "total_experience": parsed.total_experience,
        "total_experience_years": parsed.total_experience_years,
        "degree": parsed.degree,
        "university": parsed.university,
        "current_role": parsed.current_role,
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "extracted_skills": parsed.extracted_skills,
        "matched_highlights": matched_highlights,
        "raw_preview": parsed.raw_preview,
    }


def rank_candidates(
    parsed_resumes: List[ParsedResume],
    required_skills: List[RequiredSkill],
) -> List[Dict[str, Any]]:
    """
    Score all candidates and sort descending by:
    1. match_score
    2. total matched required skills count
    3. estimated experience years
    """
    scored = [score_candidate(p, required_skills) for p in parsed_resumes]
    scored.sort(
        key=lambda c: (
            c["match_score"],
            len(c["matched_skills"]),
            c["total_experience_years"],
        ),
        reverse=True,
    )
    for idx, candidate in enumerate(scored, start=1):
        candidate["rank"] = idx
    return scored
