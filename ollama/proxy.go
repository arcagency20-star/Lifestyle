package main

import (
	"crypto/subtle"
	"encoding/json"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"strings"
	"time"
)

func main() {
	token := os.Getenv("OLLAMA_PROXY_TOKEN")
	if token == "" {
		log.Fatal("OLLAMA_PROXY_TOKEN is required")
	}

	target, err := url.Parse("http://127.0.0.1:11434")
	if err != nil {
		log.Fatal(err)
	}
	upstream := httputil.NewSingleHostReverseProxy(target)
	upstream.ErrorHandler = func(w http.ResponseWriter, r *http.Request, err error) {
		log.Printf("Ollama upstream unavailable: %v", err)
		http.Error(w, "AI model is temporarily unavailable", http.StatusBadGateway)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		resp, err := http.Get("http://127.0.0.1:11434/api/ps")
		if err != nil {
			http.Error(w, "model is starting", http.StatusServiceUnavailable)
			return
		}
		defer resp.Body.Close()
		var state struct {
			Models []json.RawMessage `json:"models"`
		}
		if resp.StatusCode != http.StatusOK || json.NewDecoder(resp.Body).Decode(&state) != nil || len(state.Models) == 0 {
			http.Error(w, "model is not loaded", http.StatusServiceUnavailable)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ready"}`))
	})

	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		allowed := (r.Method == http.MethodPost && r.URL.Path == "/api/chat") ||
			(r.Method == http.MethodGet && (r.URL.Path == "/api/tags" || r.URL.Path == "/api/version"))
		if !allowed {
			http.NotFound(w, r)
			return
		}
		provided := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
		if subtle.ConstantTimeCompare([]byte(provided), []byte(token)) != 1 {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		// The gateway credential is only for this proxy. Do not forward it to Ollama.
		r.Header.Del("Authorization")
		// Ollama validates the Host header against its local bind address. The
		// incoming public Railway host must not be forwarded to the local server.
		r.Host = target.Host
		upstream.ServeHTTP(w, r)
	})

	server := &http.Server{
		Addr:              ":" + envOr("PORT", "3000"),
		Handler:           mux,
		ReadHeaderTimeout: 10 * time.Second,
	}
	log.Printf("Authenticated Ollama gateway listening on %s", server.Addr)
	log.Fatal(server.ListenAndServe())
}

func envOr(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
