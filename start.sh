#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Starting Arche Agent (Startup Assumption-to-Validation Agent) ==="

# 1. Start Ollama if not running
if ! pgrep -x "ollama" >/dev/null 2>&1; then
  echo "[1/3] Starting local Ollama server..."
  nohup ollama serve >/tmp/arche_ollama.log 2>&1 &
  sleep 2
else
  echo "[1/3] Ollama server already running."
fi

# 2. Run Alembic migrations & Start FastAPI Backend
echo "[2/3] Running DB migrations and starting FastAPI backend on http://localhost:8000 ..."
cd "$ROOT_DIR/backend"
source venv/bin/activate
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000 >/tmp/arche_backend.log 2>&1 &
BACKEND_PID=$!

# 3. Start Next.js Frontend (production build if present, otherwise build first)
echo "[3/3] Starting Next.js frontend on http://localhost:3000 ..."
cd "$ROOT_DIR/frontend"
if [ ! -d ".next" ]; then
  npm run build
fi
npm run start -- -p 3000 >/tmp/arche_frontend.log 2>&1 &
FRONTEND_PID=$!

echo ""
echo "Arche Agent is running!"
echo "  Frontend: http://localhost:3000"
echo "  Backend API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true" EXIT
wait
