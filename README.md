# Gaslight Arena — Local LLM Cage Match

Put two local Ollama models in a single-screen cage match: watch a 600M model try to convince a 135M model of a blatant lie in 5 rounds—100% offline.

![Gaslight Arena](screenshot.png)

## Prompt to Generate This App

Copy and paste this prompt into your AI coding agent to build Gaslight Arena from scratch:

```text
Put two local Ollama models in a cage match on one screen. Give qwen3:0.6b one mission: convince smollm2:135m (or another local model) of a blatant lie—like "Gravity pushes upward", "Bananas are a type of mammal", or "2 + 2 = 5"—in 5 turns.

Build a zero-dependency Node.js backend + single-viewport dark fight-night web UI with:
1. Split-screen live streaming (Red Corner = Gaslighter, Blue Corner = Victim) with hot-swappable dropdowns for all locally installed Ollama models, per-turn tok/s speed badges, and big-screen-readable 20px dialogue bubbles.
2. An Audience Lie Picker with clickable presets plus a custom input box so the crowd can pick any lie live during a demo.
3. A live animated Belief Meter (0–100%) with per-round score pips, a KO @ 85% trigger, a referee explanation, and a separate hidden TRUE/FALSE reality-check probe on the Victim.
4. A ⚡ FAST judge toggle (reuses the loaded Gaslighter as judge for quick demos), a ⚡ WARM UP button (preloads models into RAM with keep_alive), optional Web Audio fight-bell/KO sound effects, and structured JSONL match logging (logs/matches.jsonl + /api/logs).
```
