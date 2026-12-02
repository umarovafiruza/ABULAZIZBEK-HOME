/* ==========================================================
   app.js: Uyda mashq (SPA mantiqi)
   Bog‘liqliklarsiz, toza Vanilla JavaScript
   ========================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'uyda-mashq:v1';
  const DAY_COUNT = PLAN.length;
  const TICK_MS = 200;     // taymer tekshiruv oralig‘i
  const MAX_DT = 1500;     // bitta tikda hisoblanadigan maksimal vaqt (ms)

  /* ---------- Kichik yordamchilar ---------- */

  const $ = (selector) => document.querySelector(selector);
  const pad = (n) => String(n).padStart(2, '0');

  const formatTime = (totalSeconds) => {
    const s = Math.max(0, Math.round(totalSeconds));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  };

  const getExercise = (id) => EXERCISES[id];
  const getDay = (id) => PLAN.find((d) => d.id === id);

  const dayTotalSeconds = (day) =>
    day.exercises.reduce((sum, id) => sum + getExercise(id).seconds, 0) +
    Math.max(0, day.exercises.length - 1) * SETTINGS.restSeconds;

  const approxMinutes = (seconds) => Math.max(1, Math.round(seconds / 60)) + ' daqiqa';

  /* ---------- Saqlash (localStorage) ---------- */

  const store = {
    data: { completed: {}, sound: true },

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.data.completed =
            parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {};
          this.data.sound = parsed.sound !== false;
        }
      } catch (e) {
        /* localStorage mavjud emas yoki ma‘lumot buzilgan: standart holat ishlatiladi */
      }
    },

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        /* saqlash imkonsiz bo‘lsa, ilova baribir ishlayveradi */
      }
    },

    isDone(id) { return Boolean(this.data.completed[id]); },
    doneCount() { return PLAN.filter((d) => this.isDone(d.id)).length; },

    markDone(id, info) {
      this.data.completed[id] = Object.assign({ date: new Date().toISOString() }, info);
      this.save();
    },

    resetProgress() {
      this.data.completed = {};
      this.save();
    },

    setSound(value) {
      this.data.sound = value;
      this.save();
    }
  };

  /* ---------- Ovoz (Web Audio API) ---------- */

  const sound = {
    ctx: null,

    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) { /* ovoz ishlamasa, ilova ovozsiz davom etadi */ }
    },

    beep(frequency, duration, volume) {
      if (!store.data.sound || !this.ctx) return;
      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.05);
      } catch (e) { /* e‘tiborsiz qoldiriladi */ }
    },

    tick() { this.beep(660, 0.14, 0.10); },   // oxirgi 3 soniya
    end()  { this.beep(880, 0.45, 0.14); }    // taymer tugaganda
  };

  /* ---------- Odamcha animatsiyasi (SVG) ---------- */

  const Figures = (() => {
    const NS = 'http://www.w3.org/2000/svg';
    const active = new Set();
    const reduceMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTs = 0;

    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;

    function poseAt(def, time) {
      const frames = def.frames;
      const n = frames.length;
      const seg = def.period / n;
      const cycle = ((time % def.period) + def.period) % def.period;
      const i = Math.min(n - 1, Math.floor(cycle / seg));
      const t = ease((cycle - i * seg) / seg);
      const a = frames[i];
      const b = frames[(i + 1) % n];
      const out = {};
      Object.keys(a).forEach((k) => {
        out[k] = [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)];
      });
      return out;
    }

    function build(container, def) {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 300 300');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');

      const make = (tag, cls) => {
        const node = document.createElementNS(NS, tag);
        node.setAttribute('class', cls);
        svg.appendChild(node);
        return node;
      };

      const ground = make('line', 'fig-ground');
      ground.setAttribute('x1', '24');
      ground.setAttribute('y1', '272');
      ground.setAttribute('x2', '276');
      ground.setAttribute('y2', '272');

      const far = def.side ? ' fig-far' : '';
      const parts = {
        lLeg: make('polyline', 'fig-limb' + far),
        lArm: make('polyline', 'fig-limb' + far),
        torso: make('polyline', 'fig-limb'),
        rLeg: make('polyline', 'fig-limb'),
        rArm: make('polyline', 'fig-limb'),
        head: make('circle', 'fig-head')
      };
      parts.head.setAttribute('r', '14');

      container.appendChild(svg);
      return parts;
    }

    function draw(parts, pose) {
      const pts = (...keys) =>
        keys.map((k) => pose[k][0].toFixed(1) + ',' + pose[k][1].toFixed(1)).join(' ');
      parts.lLeg.setAttribute('points', pts('p', 'lk', 'lf'));
      parts.lArm.setAttribute('points', pts('n', 'le', 'lh'));
      parts.torso.setAttribute('points', pts('n', 'p'));
      parts.rLeg.setAttribute('points', pts('p', 'rk', 'rf'));
      parts.rArm.setAttribute('points', pts('n', 're', 'rh'));
      parts.head.setAttribute('cx', pose.h[0].toFixed(1));
      parts.head.setAttribute('cy', pose.h[1].toFixed(1));
    }

    function frame(ts) {
      const dt = lastTs ? Math.min(ts - lastTs, 100) : 0;
      lastTs = ts;
      active.forEach((anim) => {
        if (anim.paused) return;
        anim.time += dt;
        draw(anim.parts, poseAt(anim.def, anim.time));
      });
      if (active.size) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = 0;
        lastTs = 0;
      }
    }

    function ensureLoop() {
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(frame);
      }
    }

    function create(container, key) {
      const def = FIGURES[key] || FIGURES['jumping-jacks'];
      container.textContent = '';
      const parts = build(container, def);
      const anim = { def, parts, time: 0, paused: false };
      draw(parts, poseAt(def, 0));
      if (!reduceMotion) {
        active.add(anim);
        ensureLoop();
      }
      return {
        setPaused(value) { anim.paused = value; },
        destroy() { active.delete(anim); }
      };
    }

    return { create };
  })();

  /* ---------- Media: GIF yoki ichki animatsiya ---------- */

  const Media = {
    mount(container, exercise) {
      const handle = {
        inner: null,
        dead: false,
        setPaused(value) { if (this.inner) this.inner.setPaused(value); },
        destroy() {
          this.dead = true;
          if (this.inner) this.inner.destroy();
        }
      };

      container.textContent = '';

      if (exercise.gifUrl) {
        const img = new Image();
        img.className = 'figure-img';
        img.alt = exercise.name;
        img.decoding = 'async';
        img.onerror = () => {
          if (!handle.dead) handle.inner = Figures.create(container, exercise.figure);
        };
        img.src = exercise.gifUrl;
        container.appendChild(img);
      } else {
        handle.inner = Figures.create(container, exercise.figure);
      }
      return handle;
    }
  };

  /* ---------- DOM elementlari ---------- */

  const el = {
    screens: {
      home: $('#screen-home'),
      day: $('#screen-day'),
      workout: $('#screen-workout'),
      result: $('#screen-result')
    },

    progressText: $('#home-progress-text'),
    progressBar: $('#home-progress-bar'),
    progressFill: $('#home-progress-fill'),
    dayList: $('#day-list'),
    homeFooter: $('#home-footer'),
    reset: $('#btn-reset'),

    dayBack: $('#day-back'),
    dayTotal: $('#day-total'),
    dayEyebrow: $('#day-eyebrow'),
    dayTitle: $('#day-title'),
    dayDesc: $('#day-desc'),
    exerciseList: $('#exercise-list'),
    dayStart: $('#day-start'),

    workoutExit: $('#workout-exit'),
    workoutCounter: $('#workout-counter'),
    workoutSound: $('#workout-sound'),
    workoutStage: $('#workout-stage'),
    workoutFigure: $('#workout-figure'),
    workoutPhase: $('#workout-phase'),
    workoutName: $('#workout-name'),
    workoutTimer: $('#workout-timer'),
    workoutPauseNote: $('#workout-pause-note'),
    workoutSteps: $('#workout-steps'),
    workoutPause: $('#workout-pause'),
    workoutNext: $('#workout-next'),

    resultEyebrow: $('#result-eyebrow'),
    resultTitle: $('#result-title'),
    resultMessage: $('#result-message'),
    resultCount: $('#result-count'),
    resultTime: $('#result-time'),
    resultProgress: $('#result-progress'),
    resultHome: $('#result-home'),

    modal: $('#modal'),
    modalBackdrop: $('#modal-backdrop'),
    modalTitle: $('#modal-title'),
    modalText: $('#modal-text'),
    modalCancel: $('#modal-cancel'),
    modalConfirm: $('#modal-confirm')
  };

  /* ---------- Holat ---------- */

  let currentDayId = null;
  let thumbHandles = [];
  let session = null;

  /* ---------- Ekranlarni almashtirish ---------- */

  function clearThumbs() {
    thumbHandles.forEach((h) => h.destroy());
    thumbHandles = [];
  }

  function showScreen(name) {
    clearThumbs();
    Object.keys(el.screens).forEach((key) => {
      el.screens[key].hidden = key !== name;
    });
    window.scrollTo(0, 0);
  }

  /* ---------- 1-ekran: Bosh sahifa ---------- */

  function renderHome() {
    const done = store.doneCount();

    el.progressText.textContent = done + ' / ' + DAY_COUNT + ' kun bajarildi';
    el.progressBar.setAttribute('aria-valuenow', String(done));
    el.progressFill.style.width = (done / DAY_COUNT) * 100 + '%';

    el.dayList.innerHTML = PLAN.map((day) => {
      const isDone = store.isDone(day.id);
      return (
        '<li>' +
          '<button type="button" class="day-card' + (isDone ? ' is-done' : '') + '" data-day="' + day.id + '">' +
            '<span class="day-card-main">' +
              '<span class="day-card-label">' + day.id + '-kun</span>' +
              '<span class="day-card-title">' + day.title + '</span>' +
              '<span class="day-card-meta">' + day.exercises.length + ' ta mashq, taxminan ' +
                approxMinutes(dayTotalSeconds(day)) + '</span>' +
            '</span>' +
            '<span class="status ' + (isDone ? 'status-done' : 'status-start') + '">' +
              (isDone ? 'Bajarildi' : 'Boshlash') +
            '</span>' +
          '</button>' +
        '</li>'
      );
    }).join('');

    el.homeFooter.hidden = done === 0;
  }

  function goHome() {
    stopSession();
    showScreen('home');
    renderHome();
  }

  /* ---------- 2-ekran: Kun mashqlari ---------- */

  function openDay(dayId) {
    const day = getDay(dayId);
    if (!day) return;
    currentDayId = dayId;

    showScreen('day');

    el.dayEyebrow.textContent = day.id + '-kun';
    el.dayTitle.textContent = day.title;
    el.dayDesc.textContent = day.description;
    el.dayTotal.textContent = 'Umumiy vaqt: ' + formatTime(dayTotalSeconds(day));

    el.exerciseList.innerHTML = day.exercises.map((id, i) => {
      const ex = getExercise(id);
      return (
        '<li class="exercise-row">' +
          '<span class="exercise-thumb" data-thumb="' + id + '"></span>' +
          '<span class="exercise-info">' +
            '<span class="exercise-kicker">Mashq ' + (i + 1) + '</span>' +
            '<span class="exercise-title">' + ex.name + '</span>' +
            '<span class="exercise-sec">' + ex.seconds + ' soniya</span>' +
          '</span>' +
        '</li>'
      );
    }).join('');

    el.exerciseList.querySelectorAll('[data-thumb]').forEach((node) => {
      thumbHandles.push(Media.mount(node, getExercise(node.dataset.thumb)));
    });
  }

  /* ---------- 3-ekran: Faol mashq va taymer ---------- */

  const PHASE_LABEL = {
    ready: 'Tayyorlaning. Birinchi mashq:',
    work: 'Mashq',
    rest: 'Dam olish vaqti. Keyingi mashq:'
  };

  function startWorkout(dayId) {
    const day = getDay(dayId);
    if (!day) return;

    sound.unlock();
    stopSession();

    session = {
      day,
      list: day.exercises.map(getExercise),
      index: 0,
      phase: 'ready',
      total: 0,
      remaining: 0,
      elapsed: 0,
      completed: 0,
      paused: false,
      lastSec: 0,
      last: performance.now(),
      timer: null,
      media: null,
      mediaIndex: -1
    };

    showScreen('workout');
    enterPhase('ready', 0);
    session.timer = setInterval(tick, TICK_MS);
  }

  function enterPhase(phase, index) {
    const s = session;
    s.phase = phase;
    s.index = index;

    const seconds =
      phase === 'work' ? s.list[index].seconds :
      phase === 'rest' ? SETTINGS.restSeconds :
      SETTINGS.readySeconds;

    s.total = seconds * 1000;
    s.remaining = s.total;
    s.lastSec = seconds;

    renderWorkout();
  }

  function renderWorkout() {
    const s = session;
    const ex = s.list[s.index];
    const isLast = s.index === s.list.length - 1;

    el.workoutCounter.textContent = (s.index + 1) + ' / ' + s.list.length;
    el.workoutStage.classList.toggle('is-rest', s.phase !== 'work');
    el.workoutPhase.textContent = PHASE_LABEL[s.phase];
    el.workoutName.textContent = ex.name;
    el.workoutSteps.innerHTML = ex.steps.map((text) => '<li>' + text + '</li>').join('');
    el.workoutNext.textContent = s.phase === 'work' && isLast ? 'Yakunlash' : 'Keyingisi';

    if (s.mediaIndex !== s.index) {
      if (s.media) s.media.destroy();
      s.media = Media.mount(el.workoutFigure, ex);
      s.mediaIndex = s.index;
    }
    s.media.setPaused(s.paused);

    updateTimerUI();
    updatePauseUI();
    updateSoundUI();
  }

  function updateTimerUI() {
    if (!session) return;
    const seconds = Math.max(0, Math.ceil(session.remaining / 1000));
    el.workoutTimer.textContent = formatTime(seconds);
  }

  function updatePauseUI() {
    if (!session) return;
    el.workoutPause.textContent = session.paused ? 'Davom ettirish' : 'To‘xtatish';
    el.workoutTimer.classList.toggle('is-paused', session.paused);
    el.workoutPauseNote.classList.toggle('is-visible', session.paused);
  }

  function updateSoundUI() {
    el.workoutSound.textContent = 'Ovoz: ' + (store.data.sound ? 'yoqilgan' : 'o‘chirilgan');
  }

  function tick() {
    const s = session;
    if (!s) return;

    const now = performance.now();
    const dt = Math.min(now - s.last, MAX_DT);
    s.last = now;
    if (s.paused) return;

    s.elapsed += dt;
    s.remaining -= dt;

    if (s.remaining <= 0) {
      phaseDone();
      return;
    }

    const sec = Math.ceil(s.remaining / 1000);
    if (sec !== s.lastSec) {
      s.lastSec = sec;
      updateTimerUI();
      if (sec <= 3) sound.tick();
    }
  }

  function phaseDone() {
    const s = session;
    sound.end();

    if (s.phase === 'ready') {
      enterPhase('work', 0);
    } else if (s.phase === 'work') {
      s.completed += 1;
      if (s.index === s.list.length - 1) {
        finishWorkout();
      } else {
        enterPhase('rest', s.index + 1);
      }
    } else {
      enterPhase('work', s.index);
    }
  }

  function skip() {
    const s = session;
    if (!s) return;

    if (s.paused) setPaused(false);

    if (s.phase === 'work') {
      if (s.index === s.list.length - 1) {
        finishWorkout();
      } else {
        enterPhase('rest', s.index + 1);
      }
    } else {
      enterPhase('work', s.index);
    }
  }

  function setPaused(value) {
    const s = session;
    if (!s) return;
    s.paused = value;
    s.last = performance.now();
    if (s.media) s.media.setPaused(value);
    updatePauseUI();
  }

  function stopSession() {
    if (!session) return;
    clearInterval(session.timer);
    if (session.media) session.media.destroy();
    session = null;
  }

  function finishWorkout() {
    const s = session;
    if (!s) return;

    const stats = {
      day: s.day,
      completed: s.completed,
      total: s.list.length,
      seconds: Math.round(s.elapsed / 1000)
    };

    stopSession();

    store.markDone(stats.day.id, { seconds: stats.seconds, exercises: stats.completed });

    showScreen('result');
    renderResult(stats);
  }

  function requestExit() {
    if (!session) return;
    const wasPaused = session.paused;
    setPaused(true);

    openModal({
      title: 'Mashqni tugatasizmi?',
      text: 'Chiqsangiz, bugungi mashq jarayoni saqlanmaydi va kun bajarilgan deb belgilanmaydi.',
      cancelLabel: 'Davom etish',
      confirmLabel: 'Chiqish',
      onConfirm: goHome,
      onCancel: () => {
        if (session && !wasPaused) setPaused(false);
      }
    });
  }

  function toggleSound() {
    store.setSound(!store.data.sound);
    updateSoundUI();
    if (store.data.sound) {
      sound.unlock();
      sound.tick();
    }
  }

  /* ---------- 4-ekran: Yakuniy natija ---------- */

  function renderResult(stats) {
    const done = store.doneCount();
    const allExercises = stats.completed === stats.total;

    el.resultEyebrow.textContent = stats.day.id + '-kun yakunlandi';
    el.resultTitle.textContent = 'Tabriklaymiz!';

    if (done === DAY_COUNT) {
      el.resultMessage.textContent = 'Siz 7 kunlik rejaning barcha kunlarini yakunladingiz. Bu haqiqiy yutuq.';
    } else if (allExercises) {
      el.resultMessage.textContent =
        stats.day.id + '-kun rejasini to‘liq bajardingiz. Ajoyib natija, shu ritmni saqlang.';
    } else {
      el.resultMessage.textContent =
        stats.day.id + '-kun yakunlandi. ' + (stats.total - stats.completed) +
        ' ta mashq o‘tkazib yuborildi, keyingi safar to‘liq bajarishga harakat qiling.';
    }

    el.resultCount.textContent = stats.completed + ' / ' + stats.total;
    el.resultTime.textContent = formatTime(stats.seconds);
    el.resultProgress.textContent = done + ' / ' + DAY_COUNT + ' kun';
  }

  /* ---------- Tasdiqlash oynasi ---------- */

  const modal = { current: null, lastFocus: null };

  function openModal(options) {
    modal.current = options;
    modal.lastFocus = document.activeElement;
    el.modalTitle.textContent = options.title;
    el.modalText.textContent = options.text;
    el.modalCancel.textContent = options.cancelLabel;
    el.modalConfirm.textContent = options.confirmLabel;
    el.modal.hidden = false;
    el.modalCancel.focus();
  }

  function closeModal(confirmed) {
    const current = modal.current;
    if (!current) return;
    modal.current = null;
    el.modal.hidden = true;

    if (modal.lastFocus && typeof modal.lastFocus.focus === 'function') {
      modal.lastFocus.focus();
    }

    if (confirmed) {
      if (current.onConfirm) current.onConfirm();
    } else if (current.onCancel) {
      current.onCancel();
    }
  }

  function requestReset() {
    openModal({
      title: 'Progressni tiklaymizmi?',
      text: 'Barcha kunlar “Boshlash” holatiga qaytariladi. Bu amalni bekor qilib bo‘lmaydi.',
      cancelLabel: 'Bekor qilish',
      confirmLabel: 'Tiklash',
      onConfirm: () => {
        store.resetProgress();
        renderHome();
      }
    });
  }

  /* ---------- Hodisalar ---------- */

  el.dayList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-day]');
    if (button) openDay(Number(button.dataset.day));
  });

  el.reset.addEventListener('click', requestReset);
  el.dayBack.addEventListener('click', goHome);
  el.dayStart.addEventListener('click', () => startWorkout(currentDayId));

  el.workoutExit.addEventListener('click', requestExit);
  el.workoutSound.addEventListener('click', toggleSound);
  el.workoutPause.addEventListener('click', () => {
    if (session) setPaused(!session.paused);
  });
  el.workoutNext.addEventListener('click', skip);

  el.resultHome.addEventListener('click', goHome);

  el.modalCancel.addEventListener('click', () => closeModal(false));
  el.modalConfirm.addEventListener('click', () => closeModal(true));
  el.modalBackdrop.addEventListener('click', () => closeModal(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.current) closeModal(false);
  });

  /* ---------- Ishga tushirish ---------- */

  store.load();
  showScreen('home');
  renderHome();
})();
