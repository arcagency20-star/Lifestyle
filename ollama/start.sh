#!/usr/bin/env bash
set -euo pipefail

export OLLAMA_HOST="${OLLAMA_HOST:-127.0.0.1:11434}"
export OLLAMA_MODELS="${OLLAMA_MODELS:-/root/.ollama/models}"
export OLLAMA_KEEP_ALIVE="${OLLAMA_KEEP_ALIVE:-30m}"
MODEL="${OLLAMA_MODEL:-hf.co/tensorblock/Qwen_Qwen3-0.6B-GGUF:Q2_K}"
OLD_MODEL="hf.co/tensorblock/Qwen_Qwen3-0.6B-GGUF:Q3_K_M"

if [ -z "${OLLAMA_PROXY_TOKEN:-}" ]; then
  echo "OLLAMA_PROXY_TOKEN is required; refusing to expose Ollama without authentication." >&2
  exit 1
fi

ollama serve &
SERVER_PID=$!
ollama-proxy &
PROXY_PID=$!

cleanup() {
  kill "$PROXY_PID" "$SERVER_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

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

ollama rm "$OLD_MODEL" || true
ollama pull "$MODEL"
echo "Warming model before accepting assistant traffic: $MODEL"
ollama run "$MODEL" "Reply with OK." >/tmp/wellnest-model-warmup.log 2>&1
echo "Ollama model is loaded and warm: $MODEL"
wait "$SERVER_PID"
