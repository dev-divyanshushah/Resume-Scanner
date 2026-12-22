# TalentWrk — Resume Scanner & Skill Matcher

An editorial, NLP-powered resume scanner and candidate ranking platform built with **FastAPI** (Python) and **React + Vite + Tailwind CSS**.

## Project Structure

- `backend/` — FastAPI server, resume parser (`pymupdf` / `pypdf`, `python-docx`), and weighted skill scorer (`2×` Must-Have vs `1×` Nice-to-Have).
- `frontend/` — React + Vite + Tailwind CSS editorial UI modeled after UrbanWrk.

## Local Setup & Run Commands

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
