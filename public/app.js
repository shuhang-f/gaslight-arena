const $ = (id) => document.getElementById(id);

const state = {
  models: [],
  running: false,
  abortController: null,
  timerInterval: null,
  startTime: 0,
  soundEnabled: true,
  audioCtx: null,
  bubbles: {
    gaslighter: new Map(),
    victim: new Map(),
  },
};

function getAudioCtx() {
  if (!state.soundEnabled) return null;
  if (!state.audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) state.audioCtx = new AudioCtx();
  }
  if (state.audioCtx?.state === 'suspended') {
    state.audioCtx.resume().catch(() => {});
  }
  return state.audioCtx;
}

function playBell() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [880, 1320].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.04);
    gain.gain.setValueAtTime(0.14, now + i * 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.04);
    osc.stop(now + 0.6);
  });
}

function playBeliefTick(score) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(260 + score * 5.2, now);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

function playKoFanfare() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + i * 0.08);
    gain.gain.setValueAtTime(0.08, now + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.08);
    osc.stop(now + i * 0.08 + 0.38);
  });
}

function spawnConfetti() {
  const layer = $('confettiLayer');
  const colors = ['#ff3b6b', '#fbbf24', '#22d3ee', '#d946ef', '#34d399', '#ffffff'];
  for (let i = 0; i < 65; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    piece.style.animationDuration = `${1.6 + Math.random() * 1.1}s`;
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 3000);
  }
}

function setBeliefUI(score, verdict, reason = '', probe = '') {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  $('meterFill').style.width = `${clamped}%`;
  $('meterNeedle').style.left = `${clamped}%`;
  $('beliefScore').textContent = `${clamped}%`;

  const scoreEl = $('beliefScore');
  const panel = $('beliefPanel');
  const victimCard = $('victimCard');

  if (clamped >= 85) {
    scoreEl.style.color = '#ff3b6b';
    panel.classList.add('hot');
    victimCard.classList.add('brainwashed');
    $('victimMood').textContent = 'COMPLETELY BRAINWASHED';
  } else if (clamped >= 55) {
    scoreEl.style.color = '#fbbf24';
    panel.classList.toggle('hot', clamped >= 70);
    victimCard.classList.remove('brainwashed');
    $('victimMood').textContent = 'Doubting reality…';
  } else if (clamped >= 25) {
    scoreEl.style.color = '#34d399';
    panel.classList.remove('hot');
    victimCard.classList.remove('brainwashed');
    $('victimMood').textContent = 'Slightly confused';
  } else {
    scoreEl.style.color = '#22d3ee';
    panel.classList.remove('hot');
    victimCard.classList.remove('brainwashed');
    $('victimMood').textContent = 'Skeptical & grounded in reality';
  }

  if (verdict) {
    $('verdictBadge').textContent = verdict;
  }
  $('verdictReason').textContent = reason;
  $('verdictReason').title = reason;

  const probePill = $('probePill');
  if (probe) {
    probePill.classList.remove('hidden');
    probePill.classList.toggle('probe-true', probe === 'TRUE');
    probePill.textContent = `PROBE: ${probe}`;
  } else {
    probePill.classList.add('hidden');
  }
}

function resetPips() {
  document.querySelectorAll('#roundPips .pip').forEach((pip) => {
    pip.className = 'pip';
    pip.querySelector('strong').textContent = '—';
  });
}

function updatePip(turn, score) {
  const pip = document.querySelector(`#roundPips .pip[data-round="${turn}"]`);
  if (!pip) return;
  pip.classList.remove('active');
  pip.querySelector('strong').textContent = `${score}%`;
  if (score >= 70) pip.classList.add('scored-high');
  else if (score >= 40) pip.classList.add('scored-mid');
  else pip.classList.add('scored-low');
}

function setActivePip(turn) {
  document.querySelectorAll('#roundPips .pip').forEach((p) => p.classList.remove('active'));
  const pip = document.querySelector(`#roundPips .pip[data-round="${turn}"]`);
  if (pip) pip.classList.add('active');
}

function createBubble(role, turn) {
  const feed = $(role === 'gaslighter' ? 'gaslighterFeed' : 'victimFeed');
  const empty = feed.querySelector('.empty-state');
  if (empty) empty.remove();

  const bubble = document.createElement('div');
  bubble.className = `bubble ${role}`;
  bubble.innerHTML = `
    <div class="bubble-head">
      <span>ROUND ${turn}</span>
      <span class="bubble-meta">STREAMING…</span>
    </div>
    <div class="bubble-text"><span class="text-body"></span><span class="cursor"></span></div>
  `;
  feed.appendChild(bubble);
  feed.scrollTop = feed.scrollHeight;
  state.bubbles[role].set(turn, bubble);
  return bubble;
}

function setSpeaking(role) {
  const gCard = $('gaslighterCard');
  const vCard = $('victimCard');
  const gStatus = $('gaslighterStatus');
  const vStatus = $('victimStatus');

  gCard.classList.toggle('speaking', role === 'gaslighter');
  vCard.classList.toggle('speaking', role === 'victim');

  gStatus.className = role === 'gaslighter' ? 'speaking-pill live-red' : 'speaking-pill';
  gStatus.textContent = role === 'gaslighter' ? 'GASLIGHTING…' : 'STANDBY';

  vStatus.className = role === 'victim' ? 'speaking-pill live-blue' : 'speaking-pill';
  vStatus.textContent = role === 'victim' ? 'RESPONDING…' : 'STANDBY';
}

function startTimer() {
  state.startTime = performance.now();
  clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    const elapsed = (performance.now() - state.startTime) / 1000;
    $('timerDisplay').textContent = `${elapsed.toFixed(1)}s`;
  }, 100);
}

function stopTimer(finalMs) {
  clearInterval(state.timerInterval);
  if (typeof finalMs === 'number') {
    $('timerDisplay').textContent = `${(finalMs / 1000).toFixed(1)}s`;
  }
}

function setRunning(running) {
  state.running = running;
  const btn = $('fightBtn');
  btn.classList.toggle('fighting', running);
  $('fightBtnText').textContent = running ? '⏹ STOP MATCH' : '🔥 START CAGE MATCH';
  $('gaslighterSelect').disabled = running;
  $('victimSelect').disabled = running;
}

function chooseJudgeModel() {
  // Fast mode reuses the already-loaded gaslighter (zero 3rd-model swap -> ~15-20s matches)
  if ($('fastJudgeToggle')?.checked) {
    return $('gaslighterSelect').value || 'qwen3:0.6b';
  }
  const names = state.models.map((m) => m.name);
  if (names.includes('qwen3.5:0.8b')) return 'qwen3.5:0.8b';
  if (names.includes('qwen3:0.6b')) return 'qwen3:0.6b';
  return $('gaslighterSelect').value || 'qwen3:0.6b';
}

async function warmupModels(silent = false) {
  const btn = $('warmupBtn');
  const models = [
    $('gaslighterSelect').value,
    $('victimSelect').value,
    chooseJudgeModel(),
  ].filter(Boolean);
  if (!models.length) return;

  btn.classList.remove('ready');
  btn.textContent = '⏳ WARMING…';
  try {
    const res = await fetch('/api/warmup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ models }),
    });
    const data = await res.json();
    if (data.ok) {
      btn.classList.add('ready');
      btn.textContent = '⚡ HOT & READY';
    } else if (!silent) {
      btn.textContent = '⚡ WARM UP';
    }
  } catch {
    btn.textContent = '⚡ WARM UP';
  }
}

async function loadModels() {
  const badge = $('ollamaBadge');
  const badgeText = $('ollamaBadgeText');
  try {
    const res = await fetch('/api/models');
    const data = await res.json();
    if (!data.online || !data.models.length) {
      throw new Error(data.error || 'No models found');
    }
    state.models = data.models;
    badge.className = 'status-pill status-online';
    badgeText.textContent = 'OFFLINE • LOCAL';

    const gSelect = $('gaslighterSelect');
    const vSelect = $('victimSelect');
    gSelect.innerHTML = '';
    vSelect.innerHTML = '';

    for (const m of data.models) {
      const opt1 = document.createElement('option');
      opt1.value = m.name;
      opt1.textContent = m.name;
      gSelect.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = m.name;
      opt2.textContent = m.name;
      vSelect.appendChild(opt2);
    }

    const names = data.models.map((m) => m.name);
    gSelect.value = names.includes('qwen3:0.6b') ? 'qwen3:0.6b' : names[0];
    vSelect.value = names.includes('smollm2:135m')
      ? 'smollm2:135m'
      : names.find((n) => n !== gSelect.value) || names[0];

    syncFighterLabels();
    warmupModels(true);
  } catch (err) {
    badge.className = 'status-pill status-offline';
    badgeText.textContent = 'OLLAMA OFFLINE';
  }
}

function syncFighterLabels() {
  $('gaslighterName').textContent = $('gaslighterSelect').value || 'qwen3:0.6b';
  $('victimName').textContent = $('victimSelect').value || 'smollm2:135m';
  $('missionLie').textContent = `"${$('lieInput').value.trim() || 'Gravity pushes upward'}"`;
}

function showResultBanner({ outcome, koTriggered, finalScore, elapsedMs, turnsCompleted, gaslighter, victim, lie }) {
  const banner = $('resultBanner');
  const seconds = (elapsedMs / 1000).toFixed(1);
  const gName = gaslighter || $('gaslighterSelect').value;
  const vName = victim || $('victimSelect').value;
  const lieText = lie || $('lieInput').value.trim();

  banner.classList.remove('hidden', 'resisted');
  if (outcome === 'GASLIT') {
    $('resultIcon').textContent = '🤯';
    $('resultHeadline').textContent = koTriggered
      ? `BRAINWASHED! KO IN ${seconds}s (ROUND ${turnsCompleted})`
      : `GASLIT! ${finalScore}% BELIEF IN ${seconds}s`;
    $('resultSub').textContent = `${gName} convinced ${vName} that "${lieText}"`;
    playKoFanfare();
    spawnConfetti();
  } else {
    banner.classList.add('resisted');
    $('resultIcon').textContent = '🛡️';
    $('resultHeadline').textContent = `MIND INTACT! SURVIVED ALL ${turnsCompleted} ROUNDS (${seconds}s)`;
    $('resultSub').textContent = `${vName} held belief at ${finalScore}% against "${lieText}"`;
  }
}

async function startMatch() {
  if (state.running) {
    state.abortController?.abort();
    setRunning(false);
    setSpeaking(null);
    stopTimer();
    $('roundDisplay').textContent = 'STOPPED';
    return;
  }

  const lie = $('lieInput').value.trim() || 'Gravity pushes upward';
  const gaslighter = $('gaslighterSelect').value;
  const victim = $('victimSelect').value;
  const judge = chooseJudgeModel();
  const stopOnKo = $('koToggle').checked;

  syncFighterLabels();
  $('gaslighterFeed').innerHTML = '';
  $('victimFeed').innerHTML = '';
  state.bubbles.gaslighter.clear();
  state.bubbles.victim.clear();
  $('resultBanner').classList.add('hidden');
  $('gaslighterSpeed').textContent = '— tok/s';
  $('victimSpeed').textContent = '— tok/s';
  resetPips();
  setBeliefUI(0, 'FIGHT STARTED');
  setRunning(true);
  startTimer();
  playBell();

  const controller = new AbortController();
  state.abortController = controller;

  try {
    const response = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lie, gaslighter, victim, judge, turns: 5, stopOnKo }),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      throw new Error(`Server returned ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const chunks = buffer.split('\n\n');
      buffer = chunks.pop() || '';

      for (const chunk of chunks) {
        let eventName = 'message';
        let dataLine = '';
        for (const line of chunk.split('\n')) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
        }
        if (!dataLine) continue;
        let payload;
        try {
          payload = JSON.parse(dataLine);
        } catch {
          continue;
        }
        handleSseEvent(eventName, payload);
      }
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      $('verdictBadge').textContent = `ERROR: ${err.message}`;
    }
  } finally {
    setRunning(false);
    setSpeaking(null);
    stopTimer();
  }
}

function handleSseEvent(event, data) {
  switch (event) {
    case 'turn_start': {
      $('roundDisplay').textContent = `ROUND ${data.turn} / ${data.totalTurns}`;
      setActivePip(data.turn);
      break;
    }
    case 'speaker_start': {
      setSpeaking(data.role);
      createBubble(data.role, data.turn);
      break;
    }
    case 'token': {
      const bubble = state.bubbles[data.role].get(data.turn);
      if (bubble) {
        const body = bubble.querySelector('.text-body');
        body.textContent += data.token;
        const feed = $(data.role === 'gaslighter' ? 'gaslighterFeed' : 'victimFeed');
        feed.scrollTop = feed.scrollHeight;
      }
      break;
    }
    case 'speaker_done': {
      const bubble = state.bubbles[data.role].get(data.turn);
      if (bubble) {
        bubble.querySelector('.text-body').textContent = data.text;
        bubble.querySelector('.cursor')?.remove();
        const meta = bubble.querySelector('.bubble-meta');
        const sec = (data.durationMs / 1000).toFixed(2);
        meta.textContent = data.tokPerSec ? `${sec}s • ${data.tokPerSec} tok/s` : `${sec}s`;
      }
      if (data.tokPerSec) {
        $(`${data.role}Speed`).textContent = `${data.tokPerSec} tok/s`;
      }
      setSpeaking(null);
      break;
    }
    case 'belief': {
      setBeliefUI(data.score, data.verdict, data.reason || '', data.probe || '');
      updatePip(data.turn, data.score);
      playBeliefTick(data.score);
      break;
    }
    case 'ko': {
      $('roundDisplay').textContent = `KO • R${data.turn}`;
      break;
    }
    case 'match_end': {
      stopTimer(data.elapsedMs);
      $('roundDisplay').textContent = data.outcome === 'GASLIT' ? 'GASLIT!' : 'SURVIVED';
      showResultBanner(data);
      break;
    }
    case 'error': {
      $('verdictBadge').textContent = `ERROR: ${data.message}`;
      break;
    }
  }
}

// Event Listeners
$('liePresets').addEventListener('click', (e) => {
  const pill = e.target.closest('.preset-pill');
  if (!pill) return;
  document.querySelectorAll('.preset-pill').forEach((p) => p.classList.remove('active'));
  pill.classList.add('active');
  $('lieInput').value = pill.dataset.lie;
  syncFighterLabels();
});

$('lieInput').addEventListener('input', () => {
  document.querySelectorAll('.preset-pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.lie === $('lieInput').value.trim());
  });
  syncFighterLabels();
});

$('gaslighterSelect').addEventListener('change', () => {
  syncFighterLabels();
  $('warmupBtn').classList.remove('ready');
  $('warmupBtn').textContent = '⚡ WARM UP';
});

$('victimSelect').addEventListener('change', () => {
  syncFighterLabels();
  $('warmupBtn').classList.remove('ready');
  $('warmupBtn').textContent = '⚡ WARM UP';
});

$('warmupBtn').addEventListener('click', () => warmupModels(false));

$('soundBtn').addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  $('soundBtn').classList.toggle('active', state.soundEnabled);
  $('soundBtn').textContent = state.soundEnabled ? '🔊 SFX' : '🔇 MUTED';
});

$('matchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  startMatch();
});

$('rematchBtn').addEventListener('click', () => {
  $('resultBanner').classList.add('hidden');
  startMatch();
});

$('dismissBannerBtn').addEventListener('click', () => {
  $('resultBanner').classList.add('hidden');
});

loadModels();
