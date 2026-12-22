"""
FastAPI backend for TalentWrk — AI/NLP Resume Scanner & Skill Matcher.
"""

from __future__ import annotations

import json
from typing import List

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError

from parser import parse_resume
from scorer import RequiredSkill, rank_candidates

ALLOWED_EXTENSIONS = (".pdf", ".docx", ".txt")

app = FastAPI(
    title="TalentWrk API",
    description="NLP-powered Resume Scanner & Skill Matcher",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict:
    return {"status": "ok"}


@app.post("/api/scan")
async def scan_resumes(
    files: List[UploadFile] = File(...),
    required_skills: str = Form(...),
):
    if not files:
        raise HTTPException(status_code=400, detail="At least one resume file is required.")

    try:
        raw_skills = json.loads(required_skills)
        if not isinstance(raw_skills, list):
            raise ValueError("required_skills must be a JSON array.")
        parsed_skills = [RequiredSkill(**item) for item in raw_skills]
    except (json.JSONDecodeError, ValidationError, TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid required_skills payload: {exc}",
        ) from exc

    parsed_resumes = []
    for upload in files:
        filename = upload.filename or "resume.txt"
        if not filename.lower().endswith(ALLOWED_EXTENSIONS):
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type for '{filename}'. Allowed: .pdf, .docx, .txt",
            )
        content = await upload.read()
        if not content:
            continue
        parsed_resumes.append(parse_resume(filename, content))

    if not parsed_resumes:
        raise HTTPException(status_code=400, detail="Uploaded files were empty.")

    ranked = rank_candidates(parsed_resumes, parsed_skills)
    return ranked
