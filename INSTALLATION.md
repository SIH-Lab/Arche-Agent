# INSTALLATION.md — Arche Lead Intelligence

## Prerequisites
- **Python:** 3.11+
- **Node.js:** 20+
- **Ollama:** Local installation (`https://ollama.com`)
- **OpenRouter Free Account (Optional for live PPLX-Decider):** Free API key from `https://openrouter.ai` (zero paid credits needed for `:free` tier), OR toggle **Explicit Local Fallback** in the UI to run 100% offline via Ollama.

## 1. Local Ollama Setup
```bash
ollama serve
ollama pull qwen3:8b
ollama pull mistral:7b-instruct
```

## 2. Environment Configuration
Copy `.env.example` to `.env` and optionally add your free OpenRouter key:
```bash
cp .env.example .env
# Optional: set OPENROUTER_API_KEY=sk-or-v1-...
```

## 3. Backend Setup & Database Migrations
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```
API docs: `http://localhost:8000/docs`

## 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Web UI: `http://localhost:3000`

## 5. Run Automated Tests & Build
```bash
cd backend && ./venv/bin/pytest -v tests/test_e2e_workflow.py
cd frontend && npm run lint && npm run build
```
