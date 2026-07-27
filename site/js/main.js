/* 陈文杰.dev — 动态层：滚动显现 / 星空 / 视差 / 环境音乐 */
(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverable = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !reduceMotion && Boolean(window.gsap && window.ScrollTrigger);

  if (!reduceMotion) document.documentElement.classList.add('motion-ready');

  /* ---------- 年份 & GPS 坐标漂移 ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const coord = document.getElementById('coord');
  if (coord) {
    const base = { lat: 23.1291, lng: 113.2644 };
    setInterval(() => {
      const lat = (base.lat + (Math.random() - 0.5) * 0.0004).toFixed(4);
      const lng = (base.lng + (Math.random() - 0.5) * 0.0004).toFixed(4);
      coord.textContent = `${lat}° N, ${lng}° E`;
    }, 1600);
  }

  /* ---------- 动效导演系统：GSAP 增强，原生 Observer 降级 ---------- */
  const revealEls = [...document.querySelectorAll('.reveal')];
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const navProgress = document.querySelector('.nav-progress');
  const chapterLinks = [...document.querySelectorAll('.chapter-rail a[href^="#"]')];
  const xp = document.querySelector('.xp');
  const xpProgress = document.querySelector('.xp-progress');
  const xpRows = [...document.querySelectorAll('.xp-row')];

  const setActiveNav = (id) => {
    const chapterId = id === 'projects' || id === 'writing' ? 'portfolio' : id === 'contact' ? 'life' : id;
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${chapterId}`;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    chapterLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${chapterId}`);
    });
  };

  setActiveNav('top');

  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else if (hasGsap) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('gsap-ready');

    const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTimeline
      .fromTo('.hero-art img', { autoAlpha: 0, scale: 1.1 }, { autoAlpha: 1, scale: 1.03, duration: 1.15, ease: 'power2.out' }, 0)
      .fromTo('.hero-name', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.58 }, 0.08)
      .fromTo('.hero-role', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.54 }, 0.16)
      .fromTo('.hero-sub', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.46 }, 0.24)
      .fromTo('.hero-actions', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.32)
      .fromTo('.hero-status', { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.45 }, 0.4)
      .fromTo('.pass-card', { autoAlpha: 0, y: 28, rotateX: -3 }, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.72 }, 0.22);

    gsap.to('.hero-art img', {
      yPercent: 5,
      scale: 1.08,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.7,
      },
    });

    revealEls.forEach((el) => {
      const delay = Number(el.dataset.delay || 0) * 0.06;
      const from = { autoAlpha: 0, y: 24 };
      if (el.classList.contains('stamp')) from.letterSpacing = '0.42em';
      const to = {
        autoAlpha: 1,
        y: 0,
        duration: 0.72,
        delay,
        ease: 'power3.out',
        clearProps: 'opacity,visibility,transform,letterSpacing',
        onStart: () => el.classList.add('in'),
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      };
      if (el.classList.contains('stamp')) to.letterSpacing = '0.2em';
      gsap.fromTo(el, from, to);
    });

    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => gsap.set(navProgress, { scaleX: self.progress }),
    });

    sections.forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 42%',
        end: 'bottom 42%',
        onToggle: (self) => {
          if (self.isActive) setActiveNav(section.id);
        },
      });
    });

    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: 'bottom 42%',
      onToggle: (self) => {
        if (self.isActive) setActiveNav('top');
      },
    });

    if (xp && xpProgress) {
      gsap.to(xpProgress, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: xp,
          start: 'top 72%',
          end: 'bottom 55%',
          scrub: 0.35,
        },
      });
      xpRows.forEach((row) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 68%',
          end: 'bottom 50%',
          onToggle: (self) => row.classList.toggle('route-active', self.isActive),
        });
      });
    }
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));

    const sectionIo = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) setActiveNav(visible.target.id);
    }, { rootMargin: '-38% 0px -50% 0px' });
    sections.forEach((section) => sectionIo.observe(section));

    let scrollTicking = false;
    addEventListener('scroll', () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (navProgress) navProgress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
        scrollTicking = false;
      });
    }, { passive: true });
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Hero 星空 ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 55 + '%';
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
      s.style.animationDuration = (3 + Math.random() * 4).toFixed(2) + 's';
      hero.appendChild(s);
    }

    const heroArt = hero.querySelector('.hero-art');
    if (heroArt && hoverable && !reduceMotion) {
      let heroFrame = null;
      hero.addEventListener('pointermove', (event) => {
        if (heroFrame) return;
        heroFrame = requestAnimationFrame(() => {
          const x = event.clientX / innerWidth - 0.5;
          const y = event.clientY / innerHeight - 0.5;
          heroArt.style.transform = `translate3d(${(x * -10).toFixed(2)}px, ${(y * -7).toFixed(2)}px, 0)`;
          heroFrame = null;
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', () => {
        heroArt.style.transform = '';
      });
    }
  }

  /* ---------- 登机牌卡片视差倾斜 ---------- */
  const pass = document.querySelector('.pass-card');
  if (pass && hoverable && !reduceMotion) {
    const rotatePass = hasGsap ? {
      x: window.gsap.quickTo(pass, 'rotationY', { duration: 0.45, ease: 'power3.out' }),
      y: window.gsap.quickTo(pass, 'rotationX', { duration: 0.45, ease: 'power3.out' }),
    } : null;
    let passFrame = null;
    pass.addEventListener('mousemove', (e) => {
      if (passFrame) return;
      passFrame = requestAnimationFrame(() => {
        const r = pass.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        if (rotatePass) {
          rotatePass.x(x * 5);
          rotatePass.y(-y * 5);
        } else {
          pass.style.transform = `perspective(900px) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
        }
        passFrame = null;
      });
    });
    pass.addEventListener('mouseleave', () => {
      if (rotatePass) {
        rotatePass.x(0);
        rotatePass.y(0);
      } else {
        pass.style.transform = '';
      }
    });
  }

  /* ---------- 光标辉光 ---------- */
  if (hoverable && !reduceMotion) {
    const glow = document.createElement('div');
    glow.id = 'cursor-glow';
    document.body.appendChild(glow);
    let glowFrame = null;
    addEventListener('mousemove', (e) => {
      if (glowFrame) return;
      glowFrame = requestAnimationFrame(() => {
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
        glowFrame = null;
      });
    }, { passive: true });

    const magneticLink = document.querySelector('.contact-email');
    magneticLink?.addEventListener('pointermove', (event) => {
      const rect = magneticLink.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.16;
      magneticLink.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
    magneticLink?.addEventListener('pointerleave', () => {
      magneticLink.style.transform = '';
    });
  }

  /* ---------- 作品集：轻量景深反馈，避免频繁布局计算 ---------- */
  if (hoverable && !reduceMotion) {
    document.querySelectorAll('.pf-card').forEach((card) => {
      let cardFrame = null;
      card.addEventListener('pointermove', (e) => {
        if (cardFrame) return;
        cardFrame = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          card.style.setProperty('--card-rx', `${((0.5 - y) * 2.2).toFixed(2)}deg`);
          card.style.setProperty('--card-ry', `${((x - 0.5) * 2.8).toFixed(2)}deg`);
          card.style.setProperty('--cover-x', `${(x * 100).toFixed(1)}%`);
          card.style.setProperty('--cover-y', `${(y * 100).toFixed(1)}%`);
          cardFrame = null;
        });
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--card-rx');
        card.style.removeProperty('--card-ry');
        card.style.removeProperty('--cover-x');
        card.style.removeProperty('--cover-y');
      });
    });
  }

  /* ---------- 个人生活：横向胶片带 ---------- */
  const strip = document.getElementById('lifeStrip');
  if (strip) {
    const shots = [...strip.querySelectorAll('.life-shot')];
    const idxEl = document.getElementById('lifeIndex');
    const prevButton = document.getElementById('lifePrev');
    const nextButton = document.getElementById('lifeNext');
    let activeIndex = 0;

    const current = () => {
      if (strip.scrollLeft <= 2) return 0;
      if (strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 2) return shots.length - 1;
      /* 胶片的焦点靠左展示；用左侧锚点判断，桌面宽视口也能逐张前进。 */
      const anchor = strip.scrollLeft + shots[0].offsetLeft;
      let best = 0, bestDist = Infinity;
      shots.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - anchor);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };
    const updateCount = () => {
      /* 滚到尽头时直接显示末张（末张可能无法完全居中） */
      const atEnd = strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 2;
      const i = atEnd ? shots.length - 1 : current();
      activeIndex = i;
      if (idxEl) idxEl.textContent = String(i + 1).padStart(2, '0');
      shots.forEach((shot, index) => shot.classList.toggle('is-active', index === i));
      prevButton?.toggleAttribute('disabled', i === 0);
      nextButton?.toggleAttribute('disabled', i === shots.length - 1);
    };
    let lifeFrame = null;
    const scheduleLifeUpdate = () => {
      if (lifeFrame) return;
      lifeFrame = requestAnimationFrame(() => {
        updateCount();
        lifeFrame = null;
      });
    };
    strip.addEventListener('scroll', scheduleLifeUpdate, { passive: true });
    updateCount();

    const goto = (i) => {
      const targetIndex = Math.max(0, Math.min(shots.length - 1, i));
      const s = shots[targetIndex];
      activeIndex = targetIndex;
      strip.scrollTo({
        left: targetIndex === shots.length - 1
          ? strip.scrollWidth - strip.clientWidth
          : s.offsetLeft - shots[0].offsetLeft,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    };
    prevButton?.addEventListener('click', () => goto(activeIndex - 1));
    nextButton?.addEventListener('click', () => goto(activeIndex + 1));

    /* 桌面端鼠标拖拽滚动 */
    let dragFrom = null;
    strip.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragFrom = { x: e.clientX, left: strip.scrollLeft };
    });
    addEventListener('pointermove', (e) => {
      if (!dragFrom) return;
      const dx = e.clientX - dragFrom.x;
      if (Math.abs(dx) > 4) strip.classList.add('dragging');
      strip.scrollLeft = dragFrom.left - dx;
    }, { passive: true });
    let justDragged = false;
    addEventListener('pointerup', () => {
      if (dragFrom && strip.classList.contains('dragging')) {
        justDragged = true;
        setTimeout(() => { justDragged = false; }, 0);
      }
      dragFrom = null;
      strip.classList.remove('dragging');
    });
    /* 拖拽后拦截误触发的点击 */
    strip.addEventListener('click', (e) => {
      if (justDragged) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* 自动轮播：每 3.5s 前进一张，到底回到第一张；
       悬停 / 拖拽 / 标签页隐藏时暂停，离开后恢复；仅在进入视口时运行 */
    let autoTimer = null, autoPaused = false;
    const autoNext = () => {
      goto(activeIndex >= shots.length - 1 ? 0 : activeIndex + 1);
    };
    const startAuto = () => {
      if (reduceMotion || autoTimer || shots.length < 2) return;
      autoTimer = setInterval(() => {
        if (!autoPaused && !document.hidden) autoNext();
      }, 3500);
    };
    const stopAuto = () => { clearInterval(autoTimer); autoTimer = null; };
    strip.addEventListener('pointerenter', () => { autoPaused = true; });
    strip.addEventListener('pointerleave', () => { autoPaused = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((ents) => {
        ents.forEach((en) => (en.isIntersecting ? startAuto() : stopAuto()));
      }, { threshold: 0.2 }).observe(strip);
    } else {
      startAuto();
    }
  }

  /* ---------- 环境音乐：WebAudio 实时合成，零音频文件 ----------
     A 小调氛围和弦垫（Am → F → C → G），三角波 + 微失谐正弦，
     低通滤波器由 0.06Hz LFO 缓慢呼吸。 */
  const box = document.getElementById('music');
  if (!box) return;
  const dock = document.getElementById('musicDock');
  const trackBtns = [...document.querySelectorAll('.music-track')];

  /* 经典钢琴曲目：WebAudio 音序器实时合成（均为公版古典作品，零音频文件）
     音符格式 [音, 时值单位]：音为 MIDI 编号，数组表示同时发声（低音+旋律），0 为休止 */
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const TRACKS = [
    { // A1 致爱丽丝（贝多芬）— A 小调主题
      unit: 0.26,
      notes: [
        [76, 1], [75, 1], [76, 1], [75, 1], [76, 1], [71, 1], [74, 1], [72, 1], [[57, 69], 2], [0, 1],
        [60, 1], [64, 1], [69, 1], [[52, 71], 2], [0, 1],
        [64, 1], [68, 1], [71, 1], [[57, 72], 2], [0, 1],
        [64, 1], [76, 1], [75, 1], [76, 1], [75, 1], [76, 1], [71, 1], [74, 1], [72, 1], [[57, 69], 2], [0, 1],
        [60, 1], [64, 1], [69, 1], [[52, 71], 2], [0, 1],
        [64, 1], [72, 1], [71, 1], [[57, 69], 3], [0, 2],
      ],
    },
    { // A2 月光奏鸣曲第一乐章（贝多芬）— 升 C 小调三连音分解和弦
      unit: 0.33,
      notes: [
        [56, 1], [61, 1], [64, 1], [56, 1], [61, 1], [64, 1], [56, 1], [61, 1], [64, 1], [56, 1], [61, 1], [64, 1],
        [57, 1], [61, 1], [64, 1], [57, 1], [61, 1], [64, 1], [57, 1], [62, 1], [66, 1], [57, 1], [62, 1], [66, 1],
        [56, 1], [59, 1], [64, 1], [56, 1], [59, 1], [64, 1], [56, 1], [61, 1], [64, 1], [56, 1], [61, 1], [64, 1],
        [54, 1], [59, 1], [63, 1], [54, 1], [59, 1], [63, 1], [56, 1], [60, 1], [63, 1], [56, 1], [60, 1], [63, 1],
      ],
    },
    { // B1 命运交响曲（贝多芬第五交响曲）— C 小调"命运动机"，八度叠置
      unit: 0.2,
      notes: [
        [0, 2], [[55, 67], 1], [[55, 67], 1], [[55, 67], 1], [[51, 63], 7], [0, 2],
        [[53, 65], 1], [[53, 65], 1], [[53, 65], 1], [[50, 62], 7], [0, 2],
        [[55, 67], 1], [[55, 67], 1], [[55, 67], 1], [[51, 63], 3],
        [[56, 68], 1], [[56, 68], 1], [[56, 68], 1], [[55, 67], 3],
        [[58, 70], 1], [[58, 70], 1], [[58, 70], 1], [[55, 67], 3],
        [[56, 68], 1], [[56, 68], 1], [[56, 68], 1], [[53, 65], 3],
        [[55, 67], 1], [[55, 67], 1], [[55, 67], 1], [[51, 63], 7], [0, 3],
      ],
    },
    { // B2 D 大调卡农（帕赫贝尔）— 主题声部 + 通奏低音
      unit: 0.46,
      notes: [
        [[50, 78], 1], [[45, 76], 1], [[47, 74], 1], [[42, 73], 1],
        [[43, 71], 1], [[38, 69], 1], [[43, 71], 1], [[45, 73], 1],
        [[50, 74], 1], [[45, 73], 1], [[47, 71], 1], [[42, 69], 1],
        [[43, 67], 1], [[38, 66], 1], [[43, 67], 1], [[45, 69], 1],
      ],
    },
  ];

  let ctx = null, master = null, scheduler = null;
  let trackIdx = 0, pos = 0, nextTime = 0, started = false;

  function startAudio() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }

  /* 简易钢琴音色：三角波基音 + 八度泛音，瞬时起音 + 指数衰减 */
  function pianoNote(midi, when, dur, vel) {
    const f = N(midi);
    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = f * 2;
    const h = ctx.createGain();
    h.gain.value = 0.25;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.008);
    const tail = Math.max(dur * 1.7, 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, when + tail);
    o1.connect(g);
    o2.connect(h);
    h.connect(g);
    g.connect(master);
    o1.start(when);
    o2.start(when);
    o1.stop(when + tail + 0.05);
    o2.stop(when + tail + 0.05);
  }

  /* 前瞻式音序器：每拍把 0.4s 内的音符排入队列，循环整曲 */
  function tick() {
    const tk = TRACKS[trackIdx];
    while (nextTime < ctx.currentTime + 0.4) {
      const [note, units] = tk.notes[pos];
      const dur = units * tk.unit;
      if (note) {
        const midis = Array.isArray(note) ? note : [note];
        midis.forEach((m, i) => {
          pianoNote(m, nextTime, dur, midis.length > 1 && i === 0 ? 0.11 : 0.2);
        });
      }
      nextTime += dur;
      pos = (pos + 1) % tk.notes.length;
      if (pos === 0) nextTime += tk.unit * 3; // 循环间喘息
    }
  }
  function startScheduler() {
    if (scheduler) return;
    nextTime = Math.max(nextTime, ctx.currentTime + 0.12);
    scheduler = setInterval(tick, 120);
    tick();
  }
  function stopScheduler() {
    clearInterval(scheduler);
    scheduler = null;
  }

  /* 换唱片：从头播放新曲目 */
  function applyTrack(i) {
    trackIdx = i;
    pos = 0;
    if (ctx) nextTime = ctx.currentTime + 0.15;
  }

  const isPlaying = () => box.classList.contains('playing');

  function syncTrackUI() {
    trackBtns.forEach((b) => {
      const active = Number(b.dataset.track) === trackIdx;
      b.classList.toggle('active', active);
      b.classList.toggle('playing', active && isPlaying());
    });
  }

  function setPlaying(on) {
    if (!ctx) startAudio();
    ctx.resume();
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    box.classList.toggle('playing', on);
    if (on) {
      started = true;
      master.gain.setTargetAtTime(0.9, t, 0.3); // 缓入
      startScheduler();
    } else {
      master.gain.setTargetAtTime(0, t, 0.25);  // 缓出
      stopScheduler();
    }
    syncTrackUI();
  }

  /* 唱机 = 开关曲目列表 */
  function setOpen(open) {
    dock.classList.toggle('open', open);
    box.setAttribute('aria-expanded', String(open));
  }
  box.addEventListener('click', () => setOpen(!dock.classList.contains('open')));
  addEventListener('click', (e) => {
    if (!e.target.closest('#musicDock')) setOpen(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  /* 曲目行：点当前播放中的曲目 = 暂停；点其他曲目 = 换碟并播放 */
  trackBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.track);
      if (i === trackIdx && isPlaying()) {
        setPlaying(false);
      } else {
        applyTrack(i);
        setPlaying(true);
      }
    });
  });
  syncTrackUI();

  /* 求职场景不自动播放：仅在访客主动点击唱片机/曲目时才发声，
     避免 HR 打开页面时被突然的声音打扰。播放逻辑见上方唱机与曲目点击处理。 */
})();
