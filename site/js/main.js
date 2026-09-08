/* 陈文杰.dev — 动态层：3D 透视显现 / Journey 滚动甲板 / 满装瓶环 / coverflow / 视差 / 环境音乐（Hero WebGL 见 build-core.js） */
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

  /* ---------- 移动端菜单：汉堡开合、点链接 / Esc / 回到桌面宽度自动关闭 ---------- */
  const navToggle = document.getElementById('navToggle');
  const navSheet = document.getElementById('navSheet');
  if (navToggle && navSheet) {
    const root = document.documentElement;
    const setNav = (open) => {
      root.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    };
    navToggle.addEventListener('click', () => setNav(!root.classList.contains('nav-open')));
    navSheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setNav(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
    const wide = matchMedia('(min-width: 901px)');
    (wide.addEventListener || wide.addListener).call(wide, 'change', (e) => { if (e.matches) setNav(false); });
  }

  /* ---------- 命令面板 ⌘K / Ctrl+K / "/"：搜索章节、文章、链接，↑↓ 选择，Enter 打开 ---------- */
  (() => {
    const isPost = document.body.classList.contains('post-page');
    const home = isPost ? '../index.html' : '';
    const root = isPost ? '../' : '';
    const items = [
      { g: '章节', t: 'About · 关于我', k: 'about 关于 简介 profile', h: home + '#about' },
      { g: '章节', t: 'Skills · 技术栈', k: 'skills 技能 技术栈 loadout', h: home + '#skills' },
      { g: '章节', t: 'Journey · 经历', k: 'journey 经历 实习 工作', h: home + '#journey' },
      { g: '章节', t: 'Work · 已部署作品', k: 'work 作品 项目 portfolio', h: home + '#portfolio' },
      { g: '章节', t: 'Archive · 项目档案与奖项', k: 'archive 档案 奖项 竞赛 证书', h: home + '#projects' },
      { g: '章节', t: 'Writing · 文章', k: 'writing 文章 博客 blog', h: home + '#writing' },
      { g: '章节', t: 'Life · 生活', k: 'life 生活 照片', h: home + '#life' },
      { g: '章节', t: 'Contact · 联系', k: 'contact 联系 邮箱', h: home + '#contact' },
      { g: '文章', t: '给报关单抽取做一次不自欺的评测：17 票逐格对拍，54% 到 67%', k: '评测 报关 抽取 eval golden llm 复核', h: root + 'posts/customs-extraction-eval.html' },
      { g: '文章', t: 'gopdf 渲染中文证书的三个坑，以及为什么先写 32 行验证程序', k: 'go gopdf 字体 pdf docker 证书', h: root + 'posts/gopdf-cjk-certificate.html' },
      { g: '文章', t: 'Agent 碰到不可逆按钮：一次 EDI 误发送的复盘与三道硬闸', k: 'agent edi 复盘 安全 硬闸 rpa', h: root + 'posts/edi-real-send-gates.html' },
      { g: '文章', t: '用 LangChain + Flow 编排多智能体：论文写作流水线实录', k: 'langchain flow 多智能体 论文', h: root + 'posts/multi-agent-langchain.html' },
      { g: '链接', t: '在线简历', k: 'resume cv 简历', h: root + 'resume/' },
      { g: '链接', t: '下载简历 PDF', k: 'resume pdf 下载 简历', h: root + 'resume/陈文杰-简历.pdf', dl: '陈文杰-简历.pdf' },
      { g: '链接', t: 'GitHub · 123akw', k: 'github 代码 开源', h: 'https://github.com/123akw', ext: true },
      { g: '链接', t: 'J.A.R.V.I.S. 在线演示', k: 'jarvis 贾维斯 demo 演示', h: 'https://jws.gkgeek-set.cn', ext: true },
      { g: '链接', t: 'Cora 语音输入法官网', k: 'cora 语音 输入法', h: 'https://coraai.com.cn', ext: true },
      { g: '链接', t: '发邮件 · 1539598168@qq.com', k: 'email mail 邮件 联系', h: 'mailto:1539598168@qq.com' },
      { g: '动作', t: '回到顶部', k: 'top 顶部', h: '#top', act: () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }) },
    ];
    const el = document.createElement('div');
    el.className = 'cmdk';
    el.hidden = true;
    el.innerHTML = `
      <div class="cmdk-box" role="dialog" aria-modal="true" aria-label="命令面板">
        <div class="cmdk-head"><span class="cmdk-prompt">&gt;_</span><input class="cmdk-input" type="text" autocomplete="off" spellcheck="false" placeholder="搜索章节、文章、链接…" aria-label="搜索"><kbd>ESC</kbd></div>
        <ul class="cmdk-list" role="listbox"></ul>
        <div class="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>↵</kbd> 打开</span><span>BUILD.SYS · COMMAND</span></div>
      </div>`;
    document.body.appendChild(el);
    const input = el.querySelector('.cmdk-input');
    const list = el.querySelector('.cmdk-list');
    let shown = [], cursor = 0, lastFocus = null;

    const render = () => {
      const q = input.value.trim().toLowerCase();
      shown = q ? items.filter((it) => (it.t + ' ' + it.k).toLowerCase().includes(q)) : items;
      cursor = Math.min(cursor, Math.max(0, shown.length - 1));
      let html = '', lastG = '';
      shown.forEach((it, i) => {
        if (it.g !== lastG) { html += `<li class="cmdk-group">${it.g}</li>`; lastG = it.g; }
        html += `<li class="cmdk-item${i === cursor ? ' is-active' : ''}" role="option" aria-selected="${i === cursor}" data-i="${i}"><span>${it.t}</span><small>${it.ext ? '↗' : it.dl ? '↓' : '→'}</small></li>`;
      });
      list.innerHTML = html || '<li class="cmdk-empty">没有匹配项</li>';
      list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      lastFocus = document.activeElement;
      el.hidden = false;
      requestAnimationFrame(() => el.classList.add('is-open'));
      input.value = ''; cursor = 0; render(); input.focus();
      document.documentElement.classList.add('cmdk-open');
    };
    const close = () => {
      el.classList.remove('is-open');
      document.documentElement.classList.remove('cmdk-open');
      setTimeout(() => { el.hidden = true; }, 160);
      lastFocus?.focus?.();
    };
    const go = (it) => {
      if (!it) return;
      close();
      if (it.act) { it.act(); return; }
      if (it.ext) { window.open(it.h, '_blank', 'noopener'); return; }
      if (it.dl) { const a = document.createElement('a'); a.href = it.h; a.download = it.dl; a.click(); return; }
      location.href = it.h;
    };
    input.addEventListener('input', () => { cursor = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); cursor = (cursor + 1) % Math.max(1, shown.length); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cursor = (cursor - 1 + shown.length) % Math.max(1, shown.length); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(shown[cursor]); }
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('.cmdk-item'); if (li) go(shown[Number(li.dataset.i)]); });
    list.addEventListener('mousemove', (e) => { const li = e.target.closest('.cmdk-item'); if (li && Number(li.dataset.i) !== cursor) { cursor = Number(li.dataset.i); render(); } });
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); el.hidden ? open() : close(); }
      else if (e.key === '/' && !typing && el.hidden) { e.preventDefault(); open(); }
      else if (e.key === 'Escape' && !el.hidden) { close(); }
    });
    document.querySelectorAll('.nav-cmdk').forEach((b) => b.addEventListener('click', open));
  })();

  /* ---------- 文章目录：≥1180px 右侧固定，随滚动高亮当前小节 ---------- */
  (() => {
    const body = document.querySelector('.post-page .article-body');
    if (!body) return;
    const heads = [...body.querySelectorAll('h2')];
    if (heads.length < 3) return;
    const toc = document.createElement('nav');
    toc.className = 'article-toc';
    toc.setAttribute('aria-label', '本文目录');
    toc.innerHTML = '<div class="toc-head">// CONTENTS</div>' + heads.map((h, i) => {
      if (!h.id) h.id = `sec-${i + 1}`;
      return `<a href="#${h.id}">${h.textContent.replace(/^\d+\s*·\s*/, '')}</a>`;
    }).join('');
    document.body.appendChild(toc);
    const links = [...toc.querySelectorAll('a')];
    const setActive = (id) => links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
    /* 当前小节 = 最后一个顶边越过视口 32% 线的标题；滚到页底时取最后一个 */
    let tocFrame = null;
    const track = () => {
      tocFrame = null;
      const line = innerHeight * 0.32;
      let current = heads[0];
      heads.forEach((h) => { if (h.getBoundingClientRect().top <= line) current = h; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = heads[heads.length - 1];
      setActive(current.id);
    };
    const scheduleTrack = () => { if (!tocFrame) tocFrame = requestAnimationFrame(track); };
    addEventListener('scroll', scheduleTrack, { passive: true });
    addEventListener('resize', scheduleTrack, { passive: true });
    track();
  })();

  /* ---------- 动效导演系统：GSAP 增强，原生 Observer 降级 ---------- */
  const revealEls = [...document.querySelectorAll('.reveal')];
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const navProgress = document.querySelector('.nav-progress');
  const chapterLinks = [...document.querySelectorAll('.chapter-rail a[href^="#"]')];
  const xp = document.querySelector('.xp');
  const xpProgress = document.querySelector('.xp-progress');
  const xpRows = [...document.querySelectorAll('.xp-row')];
  const contactLine = document.querySelector('.contact-line');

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
      .fromTo('.hero-name', { autoAlpha: 0, y: 34, z: -240, rotateX: 24, transformPerspective: 900, transformOrigin: '0% 100%' }, { autoAlpha: 1, y: 0, z: 0, rotateX: 0, duration: 0.86, clearProps: 'transform' }, 0.08)
      .fromTo('.hero-role', { autoAlpha: 0, y: 26, rotateX: 12, transformPerspective: 900 }, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.62, clearProps: 'transform' }, 0.18)
      .fromTo('.hero-sub', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.46 }, 0.24)
      .fromTo('.hero-actions', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.32)
      .fromTo('.hero-status', { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.45 }, 0.4)
      .fromTo('.pass-card', { autoAlpha: 0, y: 44, z: -180, rotateX: -14, rotateY: 12, transformPerspective: 1000 }, { autoAlpha: 1, y: 0, z: 0, rotateX: 0, rotateY: 0, duration: 0.95 }, 0.26);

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

    /* 透视显现：普通元素从画面深处（z -140）带 11° 俯角推到位；盖章标题沿底边翻起（rotateX -78° → 0）并收拢字距 */
    const deckRows = new Set([...(xp && xpProgress ? xpRows : []), ...(contactLine ? [contactLine] : [])]);
    revealEls.forEach((el) => {
      if (deckRows.has(el)) { el.classList.add('in'); return; } // Journey 行与 Contact 大字由滚动 3D 甲板接管
      const delay = Number(el.dataset.delay || 0) * 0.06;
      const isStamp = el.classList.contains('stamp');
      const from = isStamp
        ? { autoAlpha: 0, y: 16, rotateX: -78, transformPerspective: 900, transformOrigin: '50% 100%', letterSpacing: '0.42em' }
        : { autoAlpha: 0, y: 40, z: -140, rotateX: 11, transformPerspective: 1000, transformOrigin: '50% 0%' };
      const to = {
        autoAlpha: 1,
        y: 0,
        z: 0,
        rotateX: 0,
        duration: isStamp ? 0.95 : 0.85,
        delay,
        ease: isStamp ? 'power4.out' : 'power3.out',
        clearProps: 'opacity,visibility,transform,letterSpacing',
        onStart: () => el.classList.add('in'),
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      };
      if (isStamp) to.letterSpacing = '0.2em';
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
        /* 3D 甲板：每行随滚动从下方深处仰起、经过视口中段摊平、离开顶部时轻微俯下（手机上不做离场，正在读的行不变暗） */
        const narrow = matchMedia('(max-width: 900px)').matches;
        const deck = gsap.timeline({
          scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 0.55 },
        })
          .fromTo(row,
            { rotateX: 24, z: -240, y: 72, autoAlpha: 0.12, transformPerspective: 1100, transformOrigin: '18% 50%' },
            { rotateX: 0, z: 0, y: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0);
        if (!narrow) deck.to(row, { rotateX: -10, z: -110, y: -18, autoAlpha: 0.62, duration: 0.22, ease: 'power2.in' }, 0.78);
      });
    }
    /* Contact 大字：随滚动从底部深处仰起摊平 */
    if (contactLine) {
      gsap.fromTo(contactLine,
        { rotateX: 32, z: -320, y: 90, autoAlpha: 0.1, transformPerspective: 1100, transformOrigin: '0% 100%' },
        {
          rotateX: 0, z: 0, y: 0, autoAlpha: 1, ease: 'power2.out',
          scrollTrigger: { trigger: '.contact-band', start: 'top 92%', end: 'top 40%', scrub: 0.5 },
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
          heroArt.style.transform = `perspective(1400px) rotateY(${(x * 4).toFixed(2)}deg) rotateX(${(y * -3).toFixed(2)}deg) translate3d(${(x * -12).toFixed(2)}px, ${(y * -8).toFixed(2)}px, 0) scale(1.04)`;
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
          rotatePass.x(x * 9);
          rotatePass.y(-y * 9);
        } else {
          pass.style.transform = `perspective(900px) rotateY(${(x * 9).toFixed(2)}deg) rotateX(${(-y * 9).toFixed(2)}deg)`;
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

  /* ---------- 全息倾斜：作品卡 + data-tilt（About 名片 / 奖项 / 文章行），指针驱动 CSS 变量 ---------- */
  if (hoverable && !reduceMotion) {
    document.querySelectorAll('.pf-card, [data-tilt]').forEach((card) => {
      let cardFrame = null;
      card.addEventListener('pointermove', (e) => {
        if (cardFrame) return;
        cardFrame = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          card.style.setProperty('--card-rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
          card.style.setProperty('--card-ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
          card.style.setProperty('--cover-x', `${(x * 100).toFixed(1)}%`);
          card.style.setProperty('--cover-y', `${(y * 100).toFixed(1)}%`);
          card.style.setProperty('--par-x', `${((0.5 - x) * 16).toFixed(1)}px`);
          card.style.setProperty('--par-y', `${((0.5 - y) * 12).toFixed(1)}px`);
          cardFrame = null;
        });
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--card-rx');
        card.style.removeProperty('--card-ry');
        card.style.removeProperty('--cover-x');
        card.style.removeProperty('--cover-y');
        card.style.removeProperty('--par-x');
        card.style.removeProperty('--par-y');
      });
    });
  }

  /* ---------- Skills：满装瓶 3D 环（匀速自转，拖动旋转，松手后惯性回落到匀速） ---------- */
  const ring = document.getElementById('loadoutRing');
  if (ring && !reduceMotion) {
    const stage = ring.parentElement;
    const bottles = [...ring.children];
    const step = 360 / bottles.length;
    const IDLE = 0.011; // deg/ms ≈ 33s 一圈
    let angle = -step / 2, vel = IDLE, drag = null, ringRaf = null, ringLast = 0, ringVisible = false;
    const paint = () => {
      ring.style.transform = `rotateX(-9deg) rotateY(${angle.toFixed(2)}deg)`;
      bottles.forEach((b, i) => {
        const a = ((i * step + angle) % 360 + 360) % 360;
        const f = (Math.cos(a * Math.PI / 180) + 1) / 2; // 正面 1 → 背面 0
        b.style.opacity = (0.3 + 0.7 * f).toFixed(3);
      });
    };
    const ringFrame = (now) => {
      ringRaf = null;
      const dt = Math.min(48, now - (ringLast || now));
      ringLast = now;
      if (!drag) {
        angle += vel * dt;
        vel += (IDLE - vel) * 0.03;
      }
      paint();
      if (ringVisible && !document.hidden) ringRaf = requestAnimationFrame(ringFrame);
    };
    const wake = () => {
      if (ringRaf) return;
      ringLast = 0;
      ringRaf = requestAnimationFrame(ringFrame);
    };
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      drag = { x: e.clientX, t: e.timeStamp };
      stage.classList.add('dragging');
      stage.setPointerCapture?.(e.pointerId);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dt = Math.max(1, e.timeStamp - drag.t);
      angle += dx * 0.38;
      vel = (dx * 0.38) / dt;
      drag = { x: e.clientX, t: e.timeStamp };
      paint();
    });
    const release = () => {
      if (!drag) return;
      drag = null;
      stage.classList.remove('dragging');
      vel = Math.max(-0.9, Math.min(0.9, vel));
      wake();
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('lostpointercapture', release);
    paint();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((ents) => {
        ringVisible = ents.some((en) => en.isIntersecting);
        if (ringVisible) wake();
      }, { threshold: 0.05 }).observe(stage);
    } else {
      ringVisible = true;
      wake();
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && ringVisible) wake(); });
  }

  /* ---------- 个人生活：横向胶片带 ---------- */
  const strip = document.getElementById('lifeStrip');
  if (strip) {
    const shots = [...strip.querySelectorAll('.life-shot')];
    const idxEl = document.getElementById('lifeIndex');
    const prevButton = document.getElementById('lifePrev');
    const nextButton = document.getElementById('lifeNext');
    let activeIndex = 0;

    /* coverflow 模式：焦点在中线；reduced-motion 下退回左锚点平铺模式 */
    const flow3d = !reduceMotion;
    if (flow3d) strip.classList.add('is-3d');
    const anchorOf = (s) => (flow3d ? s.offsetLeft + s.offsetWidth / 2 : s.offsetLeft);
    const anchorLine = () => (flow3d ? strip.scrollLeft + strip.clientWidth / 2 : strip.scrollLeft + shots[0].offsetLeft);

    const current = () => {
      if (strip.scrollLeft <= 2) return 0;
      if (strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 2) return shots.length - 1;
      const anchor = anchorLine();
      let best = 0, bestDist = Infinity;
      shots.forEach((s, i) => {
        const d = Math.abs(anchorOf(s) - anchor);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };

    /* 按每张与中线的距离给 3D 姿态：中间摊平，两侧向中心转 30°/格并沉入景深；原生滚动/拖拽/吸附全部保留 */
    const layout3d = () => {
      if (!flow3d) return;
      const mid = strip.scrollLeft + strip.clientWidth / 2;
      const unit = shots[0].offsetWidth + 20;
      shots.forEach((s) => {
        const d = Math.max(-2.8, Math.min(2.8, (s.offsetLeft + s.offsetWidth / 2 - mid) / unit));
        const ad = Math.abs(d);
        const near = Math.min(ad, 1);
        s.style.transform = `translateZ(${(-ad * 120).toFixed(1)}px) rotateY(${(d * 30).toFixed(2)}deg) scale(${(1 - near * 0.05).toFixed(3)})`;
        s.style.opacity = (ad < 0.35 ? 1 : Math.max(0.3, 1 - (ad - 0.35) * 0.42)).toFixed(3);
        s.style.zIndex = String(12 - Math.round(ad * 3));
      });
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
        layout3d();
        lifeFrame = null;
      });
    };
    strip.addEventListener('scroll', scheduleLifeUpdate, { passive: true });
    addEventListener('resize', scheduleLifeUpdate, { passive: true });
    updateCount();
    layout3d();

    const goto = (i) => {
      const targetIndex = Math.max(0, Math.min(shots.length - 1, i));
      const s = shots[targetIndex];
      activeIndex = targetIndex;
      strip.scrollTo({
        left: flow3d
          ? s.offsetLeft + s.offsetWidth / 2 - strip.clientWidth / 2
          : (targetIndex === shots.length - 1 ? strip.scrollWidth - strip.clientWidth : s.offsetLeft - shots[0].offsetLeft),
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
