const RING_CIRCUMFERENCE = 628.3;

const el = {
  body: document.body,
  modeLabel: document.getElementById('modeLabel'),
  timeDisplay: document.getElementById('timeDisplay'),
  ringProgress: document.getElementById('ringProgress'),
  startPauseBtn: document.getElementById('startPauseBtn'),
  resetBtn: document.getElementById('resetBtn'),
  skipBtn: document.getElementById('skipBtn'),
  focusInput: document.getElementById('focusInput'),
  shortBreakInput: document.getElementById('shortBreakInput'),
  longBreakInput: document.getElementById('longBreakInput'),
  cycleDots: document.getElementById('cycleDots'),
  cycleCount: document.getElementById('cycleCount'),
};

const MODE_LABELS = {
  focus: 'Foco',
  shortBreak: 'Pausa curta',
  longBreak: 'Pausa longa',
};

const CYCLES_BEFORE_LONG_BREAK = 4;
const STORAGE_KEY = 'pomodoro-cycles-' + new Date().toISOString().slice(0, 10);

let state = {
  mode: 'focus',
  secondsLeft: 25 * 60,
  totalSeconds: 25 * 60,
  running: false,
  cyclesCompleted: Number(localStorage.getItem(STORAGE_KEY)) || 0,
};

let intervalId = null;

function getDurationSeconds(mode) {
  const map = {
    focus: Number(el.focusInput.value) || 25,
    shortBreak: Number(el.shortBreakInput.value) || 5,
    longBreak: Number(el.longBreakInput.value) || 15,
  };
  return map[mode] * 60;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function render() {
  el.body.className = `mode-${state.mode}`;
  el.modeLabel.textContent = MODE_LABELS[state.mode];
  el.timeDisplay.textContent = formatTime(state.secondsLeft);
  document.title = `${formatTime(state.secondsLeft)} · ${MODE_LABELS[state.mode]}`;

  const progress = 1 - state.secondsLeft / state.totalSeconds;
  el.ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  el.startPauseBtn.textContent = state.running ? 'Pausar' : 'Iniciar';

  el.cycleCount.textContent = state.cyclesCompleted;
  renderDots();
}

function renderDots() {
  el.cycleDots.innerHTML = '';
  const filledInSet = state.cyclesCompleted % CYCLES_BEFORE_LONG_BREAK;
  for (let i = 0; i < CYCLES_BEFORE_LONG_BREAK; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i < filledInSet ? ' filled' : '');
    el.cycleDots.appendChild(dot);
  }
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    [0, 0.18, 0.36].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = i === 2 ? 880 : 660;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.2, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  } catch (e) {
    /* audio not available */
  }
}

function nextMode() {
  if (state.mode === 'focus') {
    state.cyclesCompleted += 1;
    localStorage.setItem(STORAGE_KEY, state.cyclesCompleted);
    const isLongBreakDue = state.cyclesCompleted % CYCLES_BEFORE_LONG_BREAK === 0;
    return isLongBreakDue ? 'longBreak' : 'shortBreak';
  }
  return 'focus';
}

function switchMode(mode) {
  state.mode = mode;
  state.totalSeconds = getDurationSeconds(mode);
  state.secondsLeft = state.totalSeconds;
}

function tick() {
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    playBeep();
    switchMode(nextMode());
  }
  render();
}

function start() {
  if (state.running) return;
  state.running = true;
  intervalId = setInterval(tick, 1000);
  render();
}

function pause() {
  state.running = false;
  clearInterval(intervalId);
  render();
}

function reset() {
  pause();
  state.totalSeconds = getDurationSeconds(state.mode);
  state.secondsLeft = state.totalSeconds;
  render();
}

function skip() {
  pause();
  switchMode(nextMode());
  render();
}

el.startPauseBtn.addEventListener('click', () => {
  state.running ? pause() : start();
});
el.resetBtn.addEventListener('click', reset);
el.skipBtn.addEventListener('click', skip);

[el.focusInput, el.shortBreakInput, el.longBreakInput].forEach((input) => {
  input.addEventListener('change', () => {
    if (!state.running) {
      state.totalSeconds = getDurationSeconds(state.mode);
      state.secondsLeft = state.totalSeconds;
      render();
    }
  });
});

switchMode('focus');
state.cyclesCompleted = Number(localStorage.getItem(STORAGE_KEY)) || 0;
render();
