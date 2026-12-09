#!/usr/bin/env bash
set -euo pipefail
export OLLAMA_HOST="${OLLAMA_HOST:-0.0.0.0:11434}"
export OLLAMA_MODELS="${OLLAMA_MODELS:-/root/.ollama/models}"
MODEL="${OLLAMA_MODEL:-hf.co/tensorblock/Qwen_Qwen3-0.6B-GGUF:Q3_K_M}"
ollama serve &
SERVER_PID=$!
cleanup() { kill "$SERVER_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM
for attempt in $(seq 1 120); do
  if curl -fsS http://127.0.0.1:11434/api/tags >/dev/null; then break; fi
  sleep 2
done
curl -fsS http://127.0.0.1:11434/api/tags >/dev/null
ollama pull "$MODEL"
wait "$SERVER_PID"
