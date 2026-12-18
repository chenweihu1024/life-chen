const storageKey = "life-ambience";

function sourceUrl() {
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${base.endsWith("/") ? "" : "/"}audio/piano-1.m4a`;
}

function startAmbience() {
  if (!document.querySelector("[data-ambience]")) return;

  const audio = new Audio(sourceUrl());
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.7;

  let playing = false;
  let starting = false;
  let armed = false;

  const paint = () => {
    document.querySelectorAll<HTMLButtonElement>("[data-ambience]").forEach((button) => {
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-label", playing ? "暂停背景音乐" : "播放背景音乐");
    });
  };

  const muted = () => sessionStorage.getItem(storageKey) === "muted";

  const stop = (remember: boolean) => {
    audio.pause();
    audio.currentTime = 0;
    playing = false;
    if (remember) sessionStorage.setItem(storageKey, "muted");
    paint();
  };

  const start = async () => {
    if (playing || starting || muted()) return false;
    starting = true;
    try {
      await audio.play();
      playing = true;
      paint();
      return true;
    } catch {
      return false;
    } finally {
      starting = false;
    }
  };

  const arm = () => {
    if (armed) return;
    armed = true;
    const once = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-ambience]")) return;
      window.removeEventListener("pointerdown", once);
      window.removeEventListener("keydown", once);
      void start();
    };
    window.addEventListener("pointerdown", once);
    window.addEventListener("keydown", once);
  };

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("[data-ambience]");
    if (!button) return;

    if (playing) {
      stop(true);
      return;
    }
    sessionStorage.removeItem(storageKey);
    void start();
  });

  audio.addEventListener("ended", () => {
    if (!audio.loop) stop(false);
  });

  document.addEventListener("astro:page-load", paint);
  paint();
  if (!muted()) {
    void start().then((ok) => {
      if (!ok) arm();
    });
  }
}

startAmbience();
