/**
 * Deep Canvas FX Module.
 * Renders 60fps drifting flat water shards, click-to-splash shockwave ripples,
 * and procedural Lune-mode underwater caustics + moon reflection + cyan butterflies.
 */
window.createStageFX = function createStageFX(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let mode = 'pop'; // 'pop' | 'lune'
  let allowCaustics = true;
  let luneMix = 0;  // Smoothly interpolates 0 -> 1
  let ptrX = 0;     // Normalized [-1, 1]
  let ptrY = 0;
  let rafId = 0;
  let destroyed = false;
  let lastTime = performance.now();

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shardColors = ['#38E4FF', '#0094FF', '#FFFFFF', '#D8FF00'];

  const shards = Array.from({ length: 26 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    size: 5 + Math.random() * 11,
    speed: 0.00028 + Math.random() * 0.00065,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.018,
    depth: 0.4 + Math.random() * 0.9,
    color: shardColors[i % shardColors.length],
    alpha: 0.4 + Math.random() * 0.48
  }));

  const butterflies = Array.from({ length: 4 }, (_, i) => ({
    x: 0.54 + i * 0.1 + Math.random() * 0.04,
    y: 0.24 + i * 0.14,
    phase: i * 1.4,
    driftSpeed: 0.4 + i * 0.12,
    scale: 0.72 + (i % 3) * 0.22
  }));

  const ripples = [];
  const bursts = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnRipple(x, y, burst = true) {
    const px = typeof x === 'number' ? x : width * 0.44;
    const py = typeof y === 'number' ? y : height * 0.5;
    for (let i = 0; i < 3; i++) {
      ripples.push({
        x: px,
        y: py,
        r: 6,
        maxR: 150 + i * 75,
        delay: i * 95,
        age: 0,
        life: 900 + i * 180,
        color: i === 0 ? '#D8FF00' : i === 1 ? '#38E4FF' : '#FFFFFF'
      });
    }
    if (burst && !reduceMotion) {
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.35;
        const speed = 2.6 + Math.random() * 3.8;
        bursts.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 7,
          rot: angle,
          life: 520 + Math.random() * 260,
          age: 0,
          color: i % 3 === 0 ? '#D8FF00' : i % 2 === 0 ? '#38E4FF' : '#FFFFFF'
        });
      }
    }
  }

  function drawCausticsAndWater(time, mix) {
    if (mix <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = mix;

    // Horizon line & shimmering moonlight reflection on lower lake
    const horizonY = height * 0.69;
    const moonX = width * 0.44 + ptrX * 14;

    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    waterGrad.addColorStop(0, 'rgba(0, 128, 255, 0.38)');
    waterGrad.addColorStop(0.5, 'rgba(0, 74, 212, 0.55)');
    waterGrad.addColorStop(1, 'rgba(5, 16, 48, 0.82)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Shimmering silver/cyan moon reflection bars
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      const y = horizonY + 12 + t * (height - horizonY - 18);
      const waveOffset = Math.sin(time * 0.0022 + i * 0.9) * (14 + t * 26);
      const barW = (180 - t * 95) + Math.sin(time * 0.003 + i) * 28;
      ctx.fillStyle = i % 3 === 0
        ? `rgba(255, 255, 255, ${0.26 - t * 0.16})`
        : `rgba(56, 228, 255, ${0.32 - t * 0.18})`;
      ctx.fillRect(moonX - barW * 0.5 + waveOffset, y, barW, 2.5 + t * 2);
    }

    // Diagonal underwater caustic ribbons
    for (let i = 0; i < 6; i++) {
      const baseX = width * (0.18 + i * 0.14) + Math.sin(time * 0.0008 + i * 1.3) * 35;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 228, 255, 0.08)' : 'rgba(255, 255, 255, 0.05)';
      ctx.beginPath();
      ctx.moveTo(baseX, horizonY);
      ctx.lineTo(baseX + 70, horizonY);
      ctx.lineTo(baseX - 110, height);
      ctx.lineTo(baseX - 200, height);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp flat animated cyan butterflies
    for (const b of butterflies) {
      const bx = (b.x + Math.sin(time * 0.0006 + b.phase) * 0.028) * width + ptrX * 28;
      const by = (b.y + Math.cos(time * 0.0009 + b.phase) * 0.032) * height + ptrY * 18;
      const flap = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.0075 + b.phase));

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(time * 0.0012 + b.phase) * 0.25 - 0.25);
      ctx.scale(b.scale * flap, b.scale);

      ctx.fillStyle = '#38E4FF';
      ctx.strokeStyle = '#05080F';
      ctx.lineWidth = 1.6;
      // Left wing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-17, 4);
      ctx.lineTo(-4, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Right wing
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, -12);
      ctx.lineTo(17, 4);
      ctx.lineTo(4, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  function frame(now) {
    if (destroyed) return;
    const dt = Math.min(now - lastTime, 50);
    lastTime = now;

    const targetMix = (mode === 'lune' && allowCaustics) ? 1 : 0;
    luneMix += (targetMix - luneMix) * 0.09;

    ctx.clearRect(0, 0, width, height);

    // 1. Lune water caustics & butterflies
    drawCausticsAndWater(now, luneMix);

    // 2. Drifting flat water shards
    for (const s of shards) {
      if (!reduceMotion) {
        s.y -= s.speed * (dt * 0.06);
        s.rot += s.vRot * (dt * 0.06);
        if (s.y < -0.05) {
          s.y = 1.05;
          s.x = Math.random();
        }
      }
      const px = s.x * width + ptrX * 24 * s.depth;
      const py = s.y * height + ptrY * 16 * s.depth;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.rot);
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(0, -s.size);
      ctx.lineTo(s.size * 0.72, s.size * 0.58);
      ctx.lineTo(-s.size * 0.52, s.size * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. Click-to-splash shockwave ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (rp.delay > 0) {
        rp.delay -= dt;
        continue;
      }
      rp.age += dt;
      const p = rp.age / rp.life;
      if (p >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - p, 3);
      const radius = rp.r + (rp.maxR - rp.r) * ease;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.72;
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = Math.max(1, 3.2 * (1 - p));
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, radius, radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Radial burst shards
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      const p = b.age / b.life;
      if (p >= 1) {
        bursts.splice(i, 1);
        continue;
      }
      b.x += b.vx * (dt * 0.06);
      b.y += b.vy * (dt * 0.06);
      b.vx *= 0.96;
      b.vy *= 0.96;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(0, -b.size);
      ctx.lineTo(b.size * 0.65, b.size * 0.6);
      ctx.lineTo(-b.size * 0.5, b.size * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  rafId = requestAnimationFrame(frame);

  return {
    setMode(nextMode) {
      mode = nextMode === 'lune' ? 'lune' : 'pop';
    },
    setCausticsVisible(visible) {
      allowCaustics = !!visible;
      if (!allowCaustics) luneMix = 0;
    },
    setPointer(nx, ny) {
      ptrX = nx;
      ptrY = ny;
    },
    spawnRipple,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    }
  };
};
