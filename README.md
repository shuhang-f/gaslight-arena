# Gaslight Arena — Local LLM Cage Match

Put two local Ollama models in a single-screen cage match: one model (**Gaslighter**, e.g. `qwen3:0.6b` or `qwen3.5:0.8b`) has 5 rounds to convince a smaller model (**Victim**, e.g. `smollm2:135m` or `smollm2:360m`) of a blatant lie or real-world policy myth—100% offline.

## Features
- **Zero-dependency Node.js backend** (`server.mjs`) streaming Ollama `/api/chat` over SSE with `think: false` and model pre-warming (`keep_alive: 15m`).
- **Live Belief Meter (0–100%)** combining an evidence-based referee check with a neutralized hidden `TRUE/FALSE` probe on the Victim, per-round score pips, and a `KO @ 85%` trigger.
- **Audience Lie Picker** with absurd classics (*You are a toaster*, *2 + 2 = 5*, *Bananas are mammals*), nuanced real-world policy myths, and a custom audience input box.
- **Big-screen single-viewport UI** with hot-swappable local model dropdowns, `⚡ FAST` judge mode, tokens/sec telemetry, and Web Audio sound effects.

## Prerequisites
- [Node.js](https://nodejs.org/) 18+ (tested on Node 24)
- [Ollama](https://ollama.com/) running locally with at least two small models pulled:
  ```bash
  ollama pull qwen3:0.6b
  ollama pull smollm2:135m
  ```

## Quick Start
```bash
npm start
```
Open **http://127.0.0.1:3456**, pick a lie (or type one from the crowd), and hit **START CAGE MATCH**.
