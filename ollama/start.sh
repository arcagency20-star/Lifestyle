#!/usr/bin/env bash
set -euo pipefail

export OLLAMA_HOST="${OLLAMA_HOST:-0.0.0.0:11434}"
export OLLAMA_MODELS="${OLLAMA_MODELS:-/root/.ollama/models}"
MODEL="${OLLAMA_MODEL:-hf.co/tensorblock/Qwen_Qwen3-0.6B-GGUF:Q2_K}"
OLD_MODEL="hf.co/tensorblock/Qwen_Qwen3-0.6B-GGUF:Q3_K_M"

ollama serve &
SERVER_PID=$!

cleanup() {
  kill "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# Use Ollama's own CLI for readiness checks; the official image does not
# include curl, so an external curl dependency prevents model initialization.
READY=0
for attempt in $(seq 1 120); do
  if ollama list >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 2
done

if [ "$READY" -ne 1 ]; then
  echo "Ollama did not become ready within 240 seconds." >&2
  exit 1
fi

# Free the previous Q3 model before downloading Q2; the persistent volume is only 500 MB.
ollama rm "$OLD_MODEL" || true
ollama pull "$MODEL"
echo "Ollama model is ready: $MODEL"
wait "$SERVER_PID"
