/* canon-rock-motion.js
 * Motion Graphic (Particle Network + Dynamic Cursor + Scroll Motion Reveal)
 * + Laura Lace - Canon Rock Audio Player
 */

(function () {
  "use strict";

  const AUDIO_SRC = "./assets/images/Laura_Lace_-_Canon_Rock_(mp3.pm).mp3";

  // 1. Suntikkan gaya khusus motion graphic & pemutar musik
  const style = document.createElement("style");
  style.id = "canon-rock-motion-styles";
  style.textContent = `
    #motion-particle-canvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      opacity: 0.55;
    }

    #motion-custom-cursor {
      position: fixed;
      top: 0;
      left: 0;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #00d9ff;
      mix-blend-mode: difference;
      pointer-events: none;
      z-index: 99999;
      transform: translate(-50%, -50%);
      transition: width 0.25s ease, height 0.25s ease, opacity 0.25s ease;
      opacity: 0;
    }

    #motion-custom-cursor.is-hover {
      width: 38px;
      height: 38px;
    }

    .motion-reveal-item {
      opacity: 0;
      transform: translateY(28px) scale(0.98);
      transition: opacity 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                  transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      will-change: opacity, transform;
    }

    .motion-reveal-item.is-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    #canon-rock-player {
      position: fixed;
      bottom: 6.5rem;
      left: 2rem;
      z-index: 10050;
      display: flex;
      align-items: center;
      gap: 0.7rem;
      background: rgba(14, 15, 49, 0.92);
      color: #ffffff;
      border: 1px solid rgba(0, 217, 255, 0.45);
      border-radius: 999px;
      padding: 0.65rem 1.15rem;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.28);
      backdrop-filter: blur(8px);
      font-family: "Poppins", sans-serif;
      font-size: 1.25rem;
      cursor: pointer;
    }

    #canon-rock-player:hover {
      border-color: #00d9ff;
      transform: translateY(-2px);
    }

    .canon-eq-bars {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 14px;
    }

    .canon-eq-bars span {
      display: block;
      width: 3px;
      height: 5px;
      background: #00d9ff;
      border-radius: 2px;
      transition: height 0.2s ease;
    }

    #canon-rock-player.playing .canon-eq-bars span:nth-child(1) {
      animation: canonEq 0.55s infinite ease-in-out;
    }
    #canon-rock-player.playing .canon-eq-bars span:nth-child(2) {
      animation: canonEq 0.42s infinite ease-in-out 0.12s;
    }
    #canon-rock-player.playing .canon-eq-bars span:nth-child(3) {
      animation: canonEq 0.62s infinite ease-in-out 0.24s;
    }

    @keyframes canonEq {
      0%, 100% { height: 4px; }
      50% { height: 14px; }
    }

    @media (hover: none), (pointer: coarse) {
      #motion-custom-cursor {
        display: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  // 2. Motion Graphic: Particle Network Canvas (terinspirasi ParticleSystem.jsx)
  const canvas = document.createElement("canvas");
  canvas.id = "motion-particle-canvas";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");

  const mouse = { x: -9999, y: -9999 };
  const mouseRadius = 150;
  const connectionDistance = 120;
  let particles = [];
  let animId = null;

  class MotionParticle {
    constructor(w, h) {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.baseVx = this.vx;
      this.baseVy = this.vy;
      this.radius = Math.random() * 2 + 1;
    }

    update(w, h) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < mouseRadius && dist > 0) {
        const force = (mouseRadius - dist) / mouseRadius;
        const angle = Math.atan2(dy, dx);
        this.vx -= Math.cos(angle) * force * 0.22;
        this.vy -= Math.sin(angle) * force * 0.22;
      } else {
        this.vx += (this.baseVx - this.vx) * 0.05;
        this.vy += (this.baseVy - this.vy) * 0.05;
      }

      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > w) {
        this.vx *= -1;
        this.baseVx *= -1;
      }
      if (this.y < 0 || this.y > h) {
        this.vy *= -1;
        this.baseVy *= -1;
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#00d9ff";
      ctx.fill();
    }
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = window.innerWidth < 768 ? 35 : 75;
    particles = Array.from({ length: count }, () => new MotionParticle(canvas.width, canvas.height));
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < connectionDistance) {
          const alpha = ((connectionDistance - dist) / connectionDistance) * 0.35;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 217, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  function renderParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update(canvas.width, canvas.height);
      p.draw();
    });
    drawLines();
    animId = requestAnimationFrame(renderParticles);
  }

  resizeCanvas();
  renderParticles();

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && animId) {
      cancelAnimationFrame(animId);
      animId = null;
    } else if (!document.hidden && !animId) {
      renderParticles();
    }
  });

  // 3. Motion Graphic: Custom Cursor (terinspirasi CustomCursor.jsx)
  const cursor = document.createElement("div");
  cursor.id = "motion-custom-cursor";
  document.body.appendChild(cursor);

  document.addEventListener("mousemove", (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
    cursor.style.opacity = "1";
  });
  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
  });
  document.addEventListener("mouseover", (e) => {
    const hoverable = e.target && e.target.closest &&
      e.target.closest('a, button, [role="button"], input, textarea, select, .btn, .box');
    cursor.classList.toggle("is-hover", Boolean(hoverable));
  });

  // 4. Motion Graphic: Scroll Motion Reveal (terinspirasi FadeInAnimation.jsx)
  const targets = document.querySelectorAll("section .heading, section .row, section .box-container, .home .content, .home .image");
  targets.forEach((el) => el.classList.add("motion-reveal-item"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  targets.forEach((el) => observer.observe(el));

  // 5. Lagu: Laura Lace - Canon Rock (HTMLAudioElement dengan Loop)
  const audio = document.createElement("audio");
  audio.id = "canon-rock-audio";
  audio.src = AUDIO_SRC;
  audio.loop = true;
  audio.preload = "metadata";
  document.body.appendChild(audio);

  const btn = document.createElement("button");
  btn.id = "canon-rock-player";
  btn.type = "button";
  btn.setAttribute("aria-label", "Play or Pause Laura Lace - Canon Rock");
  btn.innerHTML = `
    <span class="canon-eq-bars" aria-hidden="true">
      <span></span><span></span><span></span>
    </span>
    <span id="canon-rock-label">Play Canon Rock</span>
  `;

  const label = () => document.getElementById("canon-rock-label");

  audio.addEventListener("play", () => {
    btn.classList.add("playing");
    if (label()) label().textContent = "Pause Canon Rock";
  });

  audio.addEventListener("pause", () => {
    btn.classList.remove("playing");
    if (label()) label().textContent = "Play Canon Rock";
  });

  audio.addEventListener("error", () => {
    btn.classList.remove("playing");
    if (label()) label().textContent = "MP3 Not Found";
  });

  btn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        if (label()) label().textContent = "Click Again";
      }
    } else {
      audio.pause();
    }
  });

  document.body.appendChild(btn);
})();
