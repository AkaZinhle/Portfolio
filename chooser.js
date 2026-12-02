(() => {
  'use strict';

  const destinations = {
    pixel: 'https://akazinhle.github.io/Fun-Portfolio/',
    manga: 'https://akazinhle.github.io/Classic-Portfolio/'
  };
  const buttons = [...document.querySelectorAll('.choice[data-destination]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const holdDuration = reduceMotion ? 100 : 1200;
  let launchLocked = false;

  // PixelFX-inspired ambient field: tiny square leaves, motes and fireflies on a low-resolution canvas.
  const canvas = document.getElementById('flora-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  const W = 320;
  const H = 220;
  const colors = ['#b9f47a', '#8ed56b', '#f6df83', '#d8ffa5', '#5fa85a'];
  const motes = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - .5) * .08,
    vy: .06 + Math.random() * .18,
    size: i % 7 === 0 ? 3 : 1 + Math.floor(Math.random() * 2),
    phase: Math.random() * Math.PI * 2,
    color: colors[i % colors.length],
    leaf: i % 5 === 0
  }));
  let lastFrame = 0;
  let pixelActive = false;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(W * scale));
    canvas.height = Math.max(1, Math.round(H * scale));
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  function drawMote(p, time) {
    const pulse = .35 + (Math.sin(time * .0018 + p.phase) + 1) * .29;
    ctx.globalAlpha = p.leaf ? .72 : pulse;
    ctx.fillStyle = p.color;
    if (p.leaf) {
      const tilt = Math.sin(time * .001 + p.phase) > 0 ? 1 : -1;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size + 2, p.size);
      ctx.fillRect(Math.round(p.x + tilt * 2), Math.round(p.y - 1), 2, 2);
    } else {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      if (p.size > 2) {
        ctx.globalAlpha = pulse * .2;
        ctx.fillRect(Math.round(p.x - 2), Math.round(p.y - 2), p.size + 4, p.size + 4);
      }
    }
  }

  function animateFlora(time) {
    if (time - lastFrame < (reduceMotion ? 1000 : 32)) {
      requestAnimationFrame(animateFlora);
      return;
    }
    lastFrame = time;
    ctx.clearRect(0, 0, W, H);
    motes.forEach((p) => {
      p.x += p.vx + Math.sin(time * .00045 + p.phase) * .06;
      p.y += p.vy;
      if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; }
      if (p.x < -5) p.x = W + 5;
      if (p.x > W + 5) p.x = -5;
      drawMote(p, time);
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateFlora);
  }

  resizeCanvas();
  requestAnimationFrame(animateFlora);
  window.addEventListener('resize', resizeCanvas, { passive: true });

  function setFocus(kind) {
    document.body.classList.toggle('has-pixel-focus', kind === 'pixel');
    document.body.classList.toggle('has-manga-focus', kind === 'manga');
    pixelActive = kind === 'pixel';
    canvas.style.opacity = pixelActive ? '.92' : '.48';
  }

  buttons.forEach((button) => {
    const kind = button.dataset.destination;
    const wrapper = button.closest('.choice-wrap');
    wrapper.addEventListener('pointerenter', () => setFocus(kind));
    wrapper.addEventListener('pointerleave', () => {
      if (!launchLocked) {
        document.body.classList.remove('has-pixel-focus', 'has-manga-focus');
        pixelActive = false;
        canvas.style.opacity = '.72';
      }
    });
    wrapper.addEventListener('focusin', () => setFocus(kind));
    wrapper.addEventListener('focusout', (event) => {
      if (!wrapper.contains(event.relatedTarget) && !launchLocked) {
        document.body.classList.remove('has-pixel-focus', 'has-manga-focus');
      }
    });

    let pressStarted = 0;
    let raf = 0;
    let startX = 0;
    let startY = 0;
    let hapticPress = false;
    const baseScale = 1.035;
    const maxScale = 1.15;

    function updateCharge(now) {
      if (!pressStarted || launchLocked) return;
      const elapsed = now - pressStarted;
      const progress = Math.min(1, elapsed / holdDuration);
      const currentScale = baseScale + progress * (maxScale - baseScale);
      button.style.setProperty('--charge', progress.toFixed(3));
      button.style.setProperty('--hold-scale', currentScale.toFixed(3));
      if (progress < 1) raf = requestAnimationFrame(updateCharge);
      else {
        pressStarted = 0;
        hapticPress = false;
        button.classList.remove('is-pressing');
        button.classList.add('is-priming');
        launch(button, kind);
      }
    }

    function beginPress(event) {
      if (launchLocked || pressStarted || (event.button !== undefined && event.button !== 0)) return;
      startX = event.clientX || 0;
      startY = event.clientY || 0;
      pressStarted = performance.now();
      hapticPress = event.pointerType === 'touch';
      if (hapticPress && typeof navigator.vibrate === 'function') {
        navigator.vibrate(reduceMotion
          ? [8, 10, 12, 8, 20, 7, 35]
          : [8, 190, 12, 165, 18, 140, 25, 115, 35, 95, 50, 80, 85, 72, 110]);
      }
      button.classList.add('is-pressing');
      button.style.setProperty('--charge', '0');
      button.style.setProperty('--hold-scale', baseScale.toFixed(3));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateCharge);
      if (event.pointerType === 'mouse' && button.setPointerCapture && event.pointerId !== undefined) {
        try { button.setPointerCapture(event.pointerId); } catch (_) { /* pointer may already be released */ }
      }
    }

    function movePress(event) {
      if (!pressStarted || launchLocked) return;
      const curX = event.clientX || 0;
      const curY = event.clientY || 0;
      const dist = Math.hypot(curX - startX, curY - startY);
      if (dist > 14) {
        endPress();
      }
    }

    function endPress() {
      if (!pressStarted || launchLocked) return;
      pressStarted = 0;
      cancelAnimationFrame(raf);
      if (hapticPress && typeof navigator.vibrate === 'function') navigator.vibrate(0);
      hapticPress = false;
      button.classList.remove('is-pressing', 'is-priming');
      button.style.setProperty('--charge', '0');
      button.style.setProperty('--hold-scale', baseScale.toFixed(3));
    }

    function resetTouchFocus(event) {
      endPress();
      if (event.pointerType !== 'touch' || launchLocked) return;
      button.blur();
      document.body.classList.remove('has-pixel-focus', 'has-manga-focus');
      pixelActive = false;
      canvas.style.opacity = '.72';
    }

    button.addEventListener('pointerdown', beginPress);
    button.addEventListener('pointermove', movePress, { passive: true });
    button.addEventListener('pointerup', resetTouchFocus);
    button.addEventListener('pointercancel', resetTouchFocus);
    button.addEventListener('lostpointercapture', resetTouchFocus);
    button.addEventListener('keydown', (event) => {
      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
        event.preventDefault();
        beginPress(event);
      }
    });
    button.addEventListener('keyup', (event) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        endPress();
      }
    });
    button.addEventListener('click', (event) => {
      if (event.detail === 0 && !launchLocked && !pressStarted) launch(button, kind);
    });
  });

  function sakugaImpact(button) {
    const fx = window.SakugaFX;
    if (!fx || reduceMotion) return;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    fx.burst(x, y, { r: 118, spikes: 19, life: .48 });
    fx.shards(x, y, { n: 14, speed: 230, size: 8, life: .82, arc: Math.PI * 2, grav: 220 });
    fx.puff(x - rect.width * .42, y + 8, { n: 6, size: 13, vx: -28, vy: -26, life: .72 });
    fx.puff(x + rect.width * .42, y - 4, { n: 6, size: 13, vx: 28, vy: -22, life: .72 });
    fx.sfx('don', x + 20, y - 82, { size: 136, rot: -.12, life: .86 });
    fx.ticks(x - 102, y - 60, { n: 3, r: 5, len: 18, dir: -2.2, life: .42 });
    fx.ticks(x + 102, y - 52, { n: 3, r: 5, len: 18, dir: -.8, life: .42 });
  }

  function pixelImpact(button) {
    if (reduceMotion) return;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const palette = ['#d8ffa5', '#9de879', '#f6df83', '#fff4cb', '#5fa85a'];
    const bits = [];
    for (let i = 0; i < 44; i++) {
      const angle = (Math.PI * 2 * i) / 44 + (Math.random() - .5) * .2;
      const speed = 1.2 + Math.random() * 4.5;
      bits.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        size: 2 + Math.floor(Math.random() * 4), life: 1,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
    const layer = document.createElement('canvas');
    layer.className = 'pixel-impact-layer';
    Object.assign(layer.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '2147482999', imageRendering: 'pixelated' });
    layer.width = Math.round(innerWidth * Math.min(2, devicePixelRatio || 1));
    layer.height = Math.round(innerHeight * Math.min(2, devicePixelRatio || 1));
    document.body.append(layer);
    const g = layer.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    g.scale(dpr, dpr);
    let frame = 0;
    const start = performance.now();
    function draw(now) {
      const elapsed = now - start;
      g.clearRect(0, 0, innerWidth, innerHeight);
      // Expanding stepped ring, echoing the pixel FX pickup/impact language.
      const ring = Math.min(1, elapsed / 280);
      g.globalAlpha = 1 - ring;
      g.strokeStyle = '#d5ff9f';
      g.lineWidth = 3;
      g.setLineDash([7, 5]);
      g.beginPath();
      g.arc(x, y, 30 + ring * 126, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      bits.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += .075;
        p.vx *= .985;
        p.life -= .022;
        g.globalAlpha = Math.max(0, p.life);
        g.fillStyle = p.color;
        g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      });
      frame = requestAnimationFrame(draw);
      if (elapsed > 760) {
        cancelAnimationFrame(frame);
        layer.remove();
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function launch(button, kind) {
    if (launchLocked) return;
    launchLocked = true;
    buttons.forEach((item) => {
      item.disabled = true;
      item.classList.toggle('is-launching', item === button);
      item.classList.remove('is-priming', 'is-pressing');
    });
    button.style.setProperty('--charge', '1');
    document.body.classList.add('is-launching');
    document.body.classList.add(`is-launching-${kind}`);

    if (kind === 'manga') sakugaImpact(button);
    else pixelImpact(button);

    if (reduceMotion) {
      window.location.assign(destinations[kind]);
      return;
    }

    if (kind === 'pixel') {
      window.setTimeout(() => {
        document.body.classList.add('is-fading-out');
      }, 620);
      window.setTimeout(() => {
        window.location.assign(destinations[kind]);
      }, 1120);
    } else {
      window.setTimeout(() => {
        document.body.classList.add('is-clearing-manga');
      }, 620);
      window.setTimeout(() => {
        window.location.assign(destinations[kind]);
      }, 1150);
    }
  }
})();
