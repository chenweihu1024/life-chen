type RGB = [number, number, number];

const night: RGB[] = [
  [5, 8, 18],
  [14, 20, 40],
  [28, 34, 58],
  [8, 10, 18],
];
const blueHour: RGB[] = [
  [36, 48, 92],
  [92, 84, 130],
  [214, 112, 86],
  [36, 28, 44],
];
const morning: RGB[] = [
  [255, 214, 176],
  [255, 176, 132],
  [255, 126, 78],
  [255, 228, 198],
];

const stars = Array.from({ length: 90 }, () => ({
  x: Math.random(),
  y: Math.random() * 0.72,
  r: Math.random() * 1.3 + 0.3,
  phase: Math.random() * Math.PI * 2,
  speed: 0.4 + Math.random() * 1.4,
}));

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
    document.documentElement.style.setProperty("--dawn", dawn.toFixed(4));
    document.documentElement.style.colorScheme = dawn > 0.62 ? "light" : "dark";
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

    const starAlpha = Math.max(0, 1 - dawn * 1.4);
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
      const mist = mixColor([48, 58, 92], [255, 190, 156], dawn);
      const glow = context.createRadialGradient(x, y, 8, x, y, width * 0.26);
      glow.addColorStop(0, rgb(mist, 0.04 + dawn * 0.1));
      glow.addColorStop(1, rgb(mist, 0));
      context.fillStyle = glow;
      context.beginPath();
      context.ellipse(x, y, width * 0.26, height * 0.07, 0, 0, Math.PI * 2);
      context.fill();
    }

    const sunRise = smooth(Math.min(1, Math.max(0, (dawn - 0.25) / 0.75)));
    const sunX = width * 0.74;
    const sunY = mix(height * 1.08, height * 0.56, sunRise);
    const sunRadius = Math.min(width, height) * 0.055;
    const halo = context.createRadialGradient(sunX, sunY, sunRadius * 0.2, sunX, sunY, sunRadius * 8);
    halo.addColorStop(0, `rgba(255, 228, 186, ${0.12 + sunRise * 0.5})`);
    halo.addColorStop(0.28, `rgba(255, 140, 72, ${0.06 + sunRise * 0.22})`);
    halo.addColorStop(1, "rgba(255, 120, 60, 0)");
    context.fillStyle = halo;
    context.fillRect(0, 0, width, height);
    if (sunRise > 0.04) {
      context.beginPath();
      context.fillStyle = `rgba(255, 246, 226, ${Math.min(1, sunRise * 1.15)})`;
      context.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
      context.fill();
    }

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

    host.__lifeSky = requestAnimationFrame(draw);
  };

  resize();
  updateDawn();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", updateDawn, { passive: true });
  host.__lifeSky = requestAnimationFrame(draw);
}

startSky();
