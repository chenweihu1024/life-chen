type RGB = [number, number, number];

const night: RGB[] = [
  [5, 8, 18],
  [14, 20, 40],
  [28, 34, 58],
  [8, 10, 18],
];
const blueHour: RGB[] = [
  [18, 26, 52],
  [36, 34, 62],
  [78, 52, 58],
  [20, 18, 32],
];
const morning: RGB[] = [
  [26, 34, 58],
  [48, 40, 58],
  [108, 64, 56],
  [28, 22, 34],
];

const stars = Array.from({ length: 90 }, () => ({
  x: Math.random(),
  y: Math.random() * 0.72,
  r: Math.random() * 1.3 + 0.3,
  phase: Math.random() * Math.PI * 2,
  speed: 0.4 + Math.random() * 1.4,
}));

const snowflakes = Array.from({ length: 42 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: 9 + Math.random() * 11,
  vx: 0.035 + Math.random() * 0.05,
  vy: 0.025 + Math.random() * 0.04,
  phase: Math.random() * Math.PI * 2,
  wobble: 0.6 + Math.random() * 1.4,
}));

const sunRings = Array.from({ length: 14 }, () => ({
  x: Math.random(),
  y: Math.random() * 0.85,
  radius: 7 + Math.random() * 16,
  vx: 0.012 + Math.random() * 0.016,
  vy: 0.006 + Math.random() * 0.01,
  phase: Math.random() * Math.PI * 2,
}));

function wrap(value: number) {
  return value - Math.floor(value);
}

function smooth(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function mixColor(a: RGB, b: RGB, t: number): RGB {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

function palette(progress: number): RGB[] {
  if (progress < 0.45) {
    const t = smooth(progress / 0.45);
    return night.map((color, index) => mixColor(color, blueHour[index], t));
  }
  const t = smooth((progress - 0.45) / 0.55);
  return blueHour.map((color, index) => mixColor(color, morning[index], t));
}

function rgb(color: RGB, alpha = 1) {
  const [r, g, b] = color.map((channel) => Math.round(channel));
  return alpha === 1 ? `rgb(${r} ${g} ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function startSky() {
  const canvas = document.querySelector<HTMLCanvasElement>("#sky");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const host = window as Window & { __lifeSky?: number };
  if (host.__lifeSky) cancelAnimationFrame(host.__lifeSky);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let dawn = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
  };

  const updateDawn = () => {
    const distance = Math.max(window.innerHeight * 1.15, 1);
    dawn = Math.min(1, Math.max(0, window.scrollY / distance));
    document.documentElement.style.setProperty("--dawn", (dawn * 0.32).toFixed(4));
    document.documentElement.style.colorScheme = "dark";
  };

  const draw = (time: number) => {
    const width = canvas.width;
    const height = canvas.height;
    const colors = palette(dawn);
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, rgb(colors[0]));
    sky.addColorStop(0.45, rgb(colors[1]));
    sky.addColorStop(0.78, rgb(colors[2]));
    sky.addColorStop(1, rgb(colors[3]));
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    const starAlpha = Math.max(0, 1 - dawn * 0.72);
    if (starAlpha > 0.02) {
      for (const star of stars) {
        const twinkle = motion.matches
          ? 0.75
          : 0.45 + 0.55 * Math.sin(time * 0.001 * star.speed + star.phase);
        context.fillStyle = `rgba(244, 236, 220, ${starAlpha * twinkle})`;
        context.beginPath();
        context.arc(star.x * width, star.y * height, star.r * (window.devicePixelRatio || 1), 0, Math.PI * 2);
        context.fill();
      }
    }

    for (let index = 0; index < 4; index += 1) {
      const drift = motion.matches ? index * 0.2 : (time * 0.000018 * (index + 1) + index * 0.23) % 1.2;
      const x = (drift - 0.1) * width;
      const y = height * (0.62 + index * 0.05) - dawn * height * 0.12;
      const mist = mixColor([32, 38, 64], [120, 78, 68], dawn);
      const glow = context.createRadialGradient(x, y, 8, x, y, width * 0.26);
      glow.addColorStop(0, rgb(mist, 0.03 + dawn * 0.035));
      glow.addColorStop(1, rgb(mist, 0));
      context.fillStyle = glow;
      context.beginPath();
      context.ellipse(x, y, width * 0.26, height * 0.07, 0, 0, Math.PI * 2);
      context.fill();
    }

    const sunRise = smooth(Math.min(1, Math.max(0, (dawn - 0.18) / 0.82)));
    const sunX = width * 0.68;
    const sunY = mix(height * 0.94, height * 0.64, sunRise);
    const sunRadius = Math.min(width, height) * 0.16;
    const halo = context.createRadialGradient(sunX, sunY, sunRadius * 0.2, sunX, sunY, sunRadius * 2.6);
    halo.addColorStop(0, `rgba(255, 214, 160, ${0.05 + sunRise * 0.16})`);
    halo.addColorStop(0.42, `rgba(255, 140, 78, ${0.03 + sunRise * 0.07})`);
    halo.addColorStop(1, "rgba(255, 120, 60, 0)");
    context.fillStyle = halo;
    context.fillRect(0, 0, width, height);
    if (sunRise > 0.02) {
      const body = context.createRadialGradient(sunX, sunY - sunRadius * 0.08, sunRadius * 0.05, sunX, sunY, sunRadius);
      body.addColorStop(0, `rgba(255, 246, 226, ${0.22 + sunRise * 0.55})`);
      body.addColorStop(0.38, `rgba(255, 206, 140, ${0.16 + sunRise * 0.28})`);
      body.addColorStop(0.72, `rgba(255, 150, 80, ${0.05 + sunRise * 0.08})`);
      body.addColorStop(1, "rgba(255, 120, 60, 0)");
      context.fillStyle = body;
      context.beginPath();
      context.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
      context.fill();
    }

    const ridge = height * 0.78;
    context.beginPath();
    context.moveTo(0, height);
    context.lineTo(0, ridge + height * 0.02);
    context.lineTo(width * 0.16, ridge - height * 0.035);
    context.lineTo(width * 0.34, ridge + height * 0.018);
    context.lineTo(width * 0.52, ridge - height * 0.02);
    context.lineTo(width * 0.66, ridge - height * 0.09);
    context.lineTo(width * 0.8, ridge - height * 0.012);
    context.lineTo(width, ridge + height * 0.028);
    context.lineTo(width, height);
    context.closePath();
    const hill = mixColor([6, 8, 16], [22, 14, 16], dawn);
    context.fillStyle = rgb(hill);
    context.fill();

    const lamp = Math.max(0, 1 - dawn * 1.7);
    if (lamp > 0.03) {
      const lampX = width * 0.16;
      const lampY = height * 0.2;
      const lampGlow = context.createRadialGradient(lampX, lampY, 4, lampX, lampY, width * 0.32);
      lampGlow.addColorStop(0, `rgba(240, 176, 64, ${0.32 * lamp})`);
      lampGlow.addColorStop(1, "rgba(240, 176, 64, 0)");
      context.fillStyle = lampGlow;
      context.fillRect(0, 0, width, height);
    }

    const seconds = time * 0.001;
    const snowAlpha = Math.max(0, 1 - smooth(dawn / 0.48));
    if (snowAlpha > 0.02) {
      const pixel = window.devicePixelRatio || 1;
      context.textAlign = "center";
      context.textBaseline = "middle";
      for (const flake of snowflakes) {
        const moved = motion.matches ? 0 : seconds;
        const x =
          wrap(flake.x + moved * flake.vx + Math.sin(seconds * flake.wobble + flake.phase) * 0.018) * width;
        const y = wrap(flake.y + moved * flake.vy) * height;
        context.font = `${Math.round(flake.size * pixel)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        context.globalAlpha = snowAlpha * (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(flake.phase)));
        context.fillText("❄️", x, y);
      }
      context.globalAlpha = 1;
    }

    const sunAlpha = smooth(Math.max(0, (dawn - 0.4) / 0.28));
    if (sunAlpha > 0.02) {
      for (const ring of sunRings) {
        const moved = motion.matches ? 0 : seconds;
        const x = wrap(ring.x + moved * ring.vx) * width;
        const y = wrap(ring.y + moved * ring.vy) * height;
        const pulse = motion.matches ? 1 : 0.92 + 0.08 * Math.sin(seconds * 0.6 + ring.phase);
        const radius = ring.radius * (window.devicePixelRatio || 1) * pulse * 3.2;
        const glow = context.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, `rgba(255, 214, 150, ${sunAlpha * 0.11})`);
        glow.addColorStop(0.42, `rgba(255, 176, 96, ${sunAlpha * 0.035})`);
        glow.addColorStop(1, "rgba(255, 150, 70, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.ellipse(x, y, radius * (1.15 + 0.45 * Math.sin(ring.phase)), radius * (0.62 + 0.2 * Math.cos(ring.phase)), ring.phase, 0, Math.PI * 2);
        context.fill();
      }
    }

    host.__lifeSky = requestAnimationFrame(draw);
  };

  resize();
  updateDawn();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", updateDawn, { passive: true });
  host.__lifeSky = requestAnimationFrame(draw);
}

startSky();
