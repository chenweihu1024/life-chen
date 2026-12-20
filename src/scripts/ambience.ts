type AmbienceController = {
  paint: () => void;
};

declare global {
  interface Window {
    __lifeAmbience?: AmbienceController;
  }
}

function sourceUrl() {
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${base.endsWith("/") ? "" : "/"}audio/piano-1.m4a`;
}

function startAmbience() {
  if (!document.querySelector("[data-ambience]")) return;

  if (window.__lifeAmbience) {
    window.__lifeAmbience.paint();
    return;
  }

  const audio = new Audio(sourceUrl());
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.7;
  audio.autoplay = false;

  let playing = false;
  let starting = false;

  const paint = () => {
    document.querySelectorAll<HTMLButtonElement>("[data-ambience]").forEach((button) => {
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-label", playing ? "暂停背景音乐" : "播放背景音乐");
    });
  };

  const stop = () => {
    audio.pause();
    audio.currentTime = 0;
    playing = false;
    paint();
  };

  const start = async () => {
    if (playing || starting) return;
    starting = true;
    try {
      await audio.play();
      playing = true;
      paint();
    } catch {
      playing = false;
      paint();
    } finally {
      starting = false;
    }
  };

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("[data-ambience]");
    if (!button) return;

    if (playing) {
      stop();
      return;
    }
    void start();
  });

  audio.addEventListener("ended", () => {
    if (!audio.loop) stop();
  });

  document.addEventListener("astro:page-load", paint);
  window.__lifeAmbience = { paint };
  paint();
}

startAmbience();
