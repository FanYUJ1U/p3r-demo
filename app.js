/**
 * App Orchestration Module.
 * Wires SITE_CONFIG, StageFX Canvas, MD Audio Synth, 3D Parallax, and View Transitions.
 */
(() => {
  const cfg = window.SITE_CONFIG;
  const root = document.documentElement;

  // 1. Hydrate Dynamic Content from SITE_CONFIG
  function renderOrbitalText() {
    const tp = document.getElementById('orbital-text-path');
    if (tp) tp.textContent = cfg.brand.orbitalRingText;
  }

  function renderHomeCopy() {
    document.getElementById('mega-top').textContent = cfg.brand.backdropWords.top;
    document.getElementById('mega-bottom').textContent = cfg.brand.backdropWords.bottom;
    document.getElementById('blue-disc-type').innerHTML = `${cfg.brand.backdropWords.blueTop}<br />${cfg.brand.backdropWords.blueBottom}`;
    document.getElementById('persp-back').textContent = cfg.brand.heroLines.back;
    document.getElementById('persp-mid').textContent = cfg.brand.heroLines.mid;
    document.getElementById('persp-front-ghost').textContent = cfg.brand.heroLines.front;
    document.getElementById('persp-front-main').textContent = cfg.brand.heroLines.front;
    document.getElementById('md-track-line').textContent = cfg.mdPlayer.subtitle;

    // About Drawer
    document.getElementById('about-tag').textContent = cfg.about.tag;
    document.getElementById('about-name').innerHTML = `${cfg.about.nameZh} <span style="font-family:var(--font-display);font-style:italic;color:var(--p3-cobalt);">${cfg.about.nameEn}</span>`;
    document.getElementById('about-bio').textContent = cfg.about.bio;
    document.getElementById('about-focus').textContent = cfg.about.focus;
    document.getElementById('about-base').textContent = cfg.about.base;
    document.getElementById('about-footer').textContent = cfg.about.footer;
  }

  function getCardSvg(type) {
    const svgs = {
      star: `<svg class="card-art-svg" viewBox="0 0 160 190" fill="none"><rect x="8" y="8" width="144" height="174" stroke="#38E4FF" stroke-width="2"/><circle cx="80" cy="82" r="46" fill="#0055E8" stroke="#FFFFFF" stroke-width="2"/><polygon points="80,26 91,68 134,68 99,92 112,134 80,108 48,134 61,92 26,68 69,68" fill="#38E4FF" stroke="#05080F" stroke-width="2"/></svg>`,
      magician: `<svg class="card-art-svg" viewBox="0 0 160 190" fill="none"><rect x="8" y="8" width="144" height="174" stroke="#D8FF00" stroke-width="2"/><rect x="44" y="34" width="72" height="114" fill="#D8FF00" stroke="#05080F" stroke-width="3"/><circle cx="80" cy="91" r="24" fill="#E61E32" stroke="#05080F" stroke-width="3"/><line x1="80" y1="22" x2="80" y2="162" stroke="#05080F" stroke-width="4"/></svg>`,
      temperance: `<svg class="card-art-svg" viewBox="0 0 160 190" fill="none"><rect x="8" y="8" width="144" height="174" stroke="#FFFFFF" stroke-width="2"/><circle cx="80" cy="64" r="24" stroke="#D8FF00" stroke-width="4"/><circle cx="80" cy="95" r="24" stroke="#38E4FF" stroke-width="4"/><circle cx="80" cy="126" r="24" stroke="#D8FF00" stroke-width="4"/><polygon points="80,26 94,54 66,54" fill="#FFFFFF"/></svg>`,
      chariot: `<svg class="card-art-svg" viewBox="0 0 160 190" fill="none"><rect x="8" y="8" width="144" height="174" stroke="#38E4FF" stroke-width="2"/><polygon points="24,145 80,35 136,145" fill="#D8FF00" stroke="#05080F" stroke-width="3"/><circle cx="80" cy="106" r="20" fill="#05080F"/><circle cx="80" cy="106" r="8" fill="#38E4FF"/></svg>`
    };
    return svgs[type] || svgs.star;
  }

  function renderTarotSection() {
    const cardsContainer = document.getElementById('floating-cards-stage');
    const menuContainer = document.getElementById('perspective-menu-list');
    cardsContainer.innerHTML = '';
    menuContainer.innerHTML = '';

    cfg.tarotCards.forEach((card, i) => {
      const slot = document.createElement('div');
      slot.className = `tarot-card-slot slot-${i}${i === 0 ? ' highlighted' : ''}`;
      slot.dataset.card = String(i);
      slot.innerHTML = `
        <div class="card-flipper">
          <div class="card-face card-face-front">
            <div class="card-numeral">${card.numeral}</div>
            ${getCardSvg(card.art)}
            <div class="card-footer-title">${card.footer}</div>
          </div>
          <div class="card-face card-face-back">
            <span class="card-back-cat">${card.backCat}</span>
            <div>
              <h3 class="card-back-title">${card.backTitle}</h3>
              <p class="card-back-body">${card.backBody}</p>
            </div>
            <span class="card-back-tip">↻ 再次点击翻回正面</span>
          </div>
        </div>
        <div class="card-ribbon-tag">
          <span class="card-ribbon-zh">${card.ribbonZh}</span>
          <span class="card-ribbon-en">${card.ribbonEn}</span>
        </div>
      `;
      slot.addEventListener('click', () => slot.classList.toggle('flipped'));
      cardsContainer.appendChild(slot);

      const mItem = document.createElement('button');
      mItem.type = 'button';
      mItem.className = `pmenu-item${i === 0 ? ' active' : ''}`;
      mItem.dataset.cardLink = String(i);
      mItem.innerHTML = `<span class="pmenu-the">THE</span><span class="pmenu-word">${card.menuWord}</span>`;
      const activate = () => {
        menuContainer.querySelectorAll('.pmenu-item').forEach((p) => p.classList.remove('active'));
        mItem.classList.add('active');
        cardsContainer.querySelectorAll('.tarot-card-slot').forEach((c) => {
          c.classList.toggle('highlighted', c.dataset.card === String(i));
        });
      };
      mItem.addEventListener('mouseenter', activate);
      mItem.addEventListener('click', () => {
        activate();
        slot.classList.toggle('flipped');
      });
      menuContainer.appendChild(mItem);
    });
  }

  // 2. Canvas FX & Mouse Parallax
  const stageFX = window.createStageFX(document.getElementById('stage-canvas'));
  const cursorEl = document.getElementById('kinetic-cursor');
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (cursorEl) {
      cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    }
  });

  document.addEventListener('mouseover', (e) => {
    if (!cursorEl) return;
    const hit = e.target.closest('button, a, .tarot-card-slot, .z-card, .cassette-widget');
    cursorEl.classList.toggle('hovering', !!hit);
  });

  function tickParallax() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    root.style.setProperty('--ry', (curX * 4.8).toFixed(3) + 'deg');
    root.style.setProperty('--rx', (-curY * 3.8).toFixed(3) + 'deg');
    root.style.setProperty('--px', (curX * 26).toFixed(2) + 'px');
    root.style.setProperty('--py', (curY * 18).toFixed(2) + 'px');
    stageFX.setPointer(curX, curY);
    requestAnimationFrame(tickParallax);
  }
  requestAnimationFrame(tickParallax);

  // Click anywhere on Home stage to trigger concentric splash ripple!
  const viewHome = document.getElementById('view-home');
  viewHome.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .cassette-widget')) return;
    stageFX.spawnRipple(e.clientX, e.clientY, true);
  });

  // 3. Entrance Choreography + Welcome Bloom
  requestAnimationFrame(() => {
    setTimeout(() => {
      viewHome.classList.remove('is-entering');
      viewHome.classList.add('is-ready');
      stageFX.spawnRipple(window.innerWidth * 0.38, window.innerHeight * 0.5, false);
    }, 60);
  });

  // 4. Dual Mode Toggle (POP <-> LUNE)
  const modeBtn = document.getElementById('mode-toggle-btn');
  const modeLabel = document.getElementById('mode-label');
  function toggleHomeMode() {
    const isLune = viewHome.classList.toggle('lune-mode');
    modeLabel.textContent = isLune ? 'LUNE // 月夜水面' : 'POP // 极简波普';
    stageFX.setMode(isLune ? 'lune' : 'pop');
    stageFX.spawnRipple(window.innerWidth * 0.38, window.innerHeight * 0.5, true);
  }
  modeBtn.addEventListener('click', toggleHomeMode);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && viewHome.classList.contains('active')) {
      e.preventDefault();
      toggleHomeMode();
    }
  });

  // 5. Web Audio MD Player
  const mdPlayer = window.createMDPlayer({ durationSeconds: cfg.mdPlayer.durationSeconds });
  const cassetteEl = document.getElementById('cassette-widget');
  const mdTimerEl = document.getElementById('md-timer');
  const mdProgressEl = document.getElementById('md-progress-fill');
  const mdStatusEl = document.getElementById('md-status-tag');

  mdPlayer.subscribe((state) => {
    cassetteEl.classList.toggle('playing', state.playing);
    mdStatusEl.textContent = state.playing ? 'PLAYING' : 'STANDBY';
    mdTimerEl.textContent = state.formatted;
    mdProgressEl.style.width = `${state.progress}%`;
  });
  cassetteEl.addEventListener('click', () => mdPlayer.toggle());

  // 6. Diagonal Wipe View Transitions
  const wipeCurtain = document.getElementById('wipe-curtain');
  let transitioning = false;

  function switchView(targetId) {
    if (transitioning) return;
    const current = document.querySelector('.view.active');
    const next = document.getElementById(targetId);
    if (!next || current === next) return;

    transitioning = true;
    wipeCurtain.classList.remove('exit');
    wipeCurtain.classList.add('active');

    setTimeout(() => {
      current.classList.remove('active');
      next.classList.add('active');
      stageFX.setCausticsVisible(targetId === 'view-home');
      wipeCurtain.classList.remove('active');
      wipeCurtain.classList.add('exit');
    }, 320);

    setTimeout(() => {
      wipeCurtain.style.transition = 'none';
      wipeCurtain.classList.remove('exit');
      void wipeCurtain.offsetWidth;
      wipeCurtain.style.transition = '';
      transitioning = false;
    }, 880);
  }

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto));
  });

  // 7. Z-Axis Depth Works Showcase
  let activeDepthIdx = 0;
  const projects = cfg.projects;
  const queueStage = document.getElementById('depth-queue-stage');
  const heroWrap = document.getElementById('depth-hero-card-wrap');
  const zCardEls = projects.map((proj, idx) => {
    const el = document.createElement('div');
    el.className = 'z-card';
    el.innerHTML = `
      <div class="z-card-label">${proj.zhTitle}</div>
      <div class="z-card-num">${proj.roman}</div>
      <div>
        <div class="z-card-cat">${proj.cat}</div>
        <div class="z-card-name">${proj.title}</div>
      </div>
      <div style="font-size:12px; color:rgba(255,255,255,0.8);">${proj.sub}</div>
    `;
    el.addEventListener('click', () => selectProject(idx));
    queueStage.appendChild(el);
    return el;
  });

  function selectProject(idx) {
    activeDepthIdx = (idx + projects.length) % projects.length;
    const p = projects[activeDepthIdx];

    document.getElementById('depth-numeral-bg').textContent = p.roman;
    document.getElementById('hero-roman').textContent = p.roman;
    document.getElementById('hero-proj-title').textContent = p.title;
    document.getElementById('hero-proj-sub').textContent = p.sub;
    document.getElementById('hero-proj-desc').textContent = p.desc;
    document.getElementById('hero-back-title').textContent = p.title;
    document.getElementById('hero-back-stack').textContent = p.stack;
    document.getElementById('hero-back-detail').textContent = p.detail;
    document.getElementById('depth-info-title').textContent = p.zhTitle;
    document.getElementById('depth-info-pill').textContent = p.cat;
    heroWrap.classList.remove('flipped');

    const isMobile = window.innerWidth <= 900;
    zCardEls.forEach((el, i) => {
      const offset = (i - activeDepthIdx + projects.length) % projects.length;
      const tx = isMobile ? offset * 24 : 65 - offset * 78;
      const ty = isMobile ? offset * 14 : 22 - offset * 34;
      const tz = -offset * 150;
      const scale = 1 - offset * 0.14;
      const blur = offset * 1.1;
      el.style.zIndex = String(projects.length - offset);
      el.style.opacity = offset === 0 ? '1' : String(Math.max(0.42, 0.92 - offset * 0.16));
      el.style.filter = blur > 0 ? `blur(${blur}px)` : 'none';
      el.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(-8deg) scale(${scale})`;
      el.style.borderColor = offset === 0 ? '#D8FF00' : '#38E4FF';
    });
  }

  document.getElementById('hero-flip-btn').addEventListener('click', () => {
    heroWrap.classList.toggle('flipped');
  });

  const viewDepth = document.getElementById('view-depth');
  viewDepth.addEventListener('wheel', (e) => {
    if (!viewDepth.classList.contains('active')) return;
    if (Math.abs(e.deltaY) > 15) {
      selectProject(activeDepthIdx + (e.deltaY > 0 ? 1 : -1));
    }
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (!viewDepth.classList.contains('active')) return;
    if (e.key === 'ArrowRight') selectProject(activeDepthIdx + 1);
    if (e.key === 'ArrowLeft') selectProject(activeDepthIdx - 1);
  });

  // Touch swipe on Depth Queue
  let touchStartX = 0;
  queueStage.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  queueStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 36) {
      selectProject(activeDepthIdx + (dx < 0 ? 1 : -1));
    }
  });

  // 8. Profile Drawer & Contact Toast
  const profileDrawer = document.getElementById('profile-drawer');
  document.getElementById('open-profile-btn').addEventListener('click', () => profileDrawer.classList.add('open'));
  document.getElementById('close-profile-btn').addEventListener('click', () => profileDrawer.classList.remove('open'));
  profileDrawer.addEventListener('click', (e) => {
    if (e.target === profileDrawer) profileDrawer.classList.remove('open');
  });

  const toastBar = document.getElementById('toast-bar');
  let toastTimer = null;
  document.getElementById('copy-contact-btn').addEventListener('click', () => {
    const email = cfg.contact.email;
    toastBar.textContent = `COPIED: ${email}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    toastBar.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBar.classList.remove('show'), 2400);
  });

  // Initialize Everything
  renderOrbitalText();
  renderHomeCopy();
  renderTarotSection();
  selectProject(0);
})();
