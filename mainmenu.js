document.addEventListener("DOMContentLoaded", () => {

  /* ===== ELEMENTS ===== */
  const game = document.getElementById("game");
  const saveMenu = document.getElementById("save-menu");

  const logo = document.getElementById("logo");
  const startBtn = document.getElementById("start-btn");
  const detailBtn = document.getElementById("detail-btn");
  const backBtn = document.querySelector(".back-btn");

  const bgm = document.getElementById("bgm");
  const clickSound = document.getElementById("click-sound");

  let introPlayed = false;

  /* ===== BGM SETUP ===== */
  bgm.volume = 0;
  bgm.loop = true;
  bgm.muted = false;

  function fadeInBGM() {
    let v = 0;
    const fade = setInterval(() => {
      v += 0.01;
      bgm.volume = Math.min(v, 0.5);
      if (v >= 0.5) clearInterval(fade);
    }, 50);
  }

  /* ===== CLICK SOUND ===== */
  function playClick() {
    if (!clickSound) return;
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});
  }

  /* ===== INTRO ===== */
  game.addEventListener("click", () => {
    if (introPlayed) return;
    introPlayed = true;

    logo.style.top = "35%";
    logo.style.animation = "none";

    startBtn.classList.remove("hidden");
    detailBtn.classList.remove("hidden");

    startBtn.classList.add("fade-in");
    detailBtn.classList.add("fade-in");
  });

  /* ===== START GAME ===== */
  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    playClick();

    bgm.play()
      .then(() => fadeInBGM())
      .catch(() => {});

    // fade main → save
    game.classList.remove("visible");
    game.classList.add("hidden");

    requestAnimationFrame(() => {
      saveMenu.classList.remove("hidden");
      saveMenu.classList.add("visible");
    });
  });

  /* ===== BACK BUTTON ===== */
  if (backBtn) {
    backBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      playClick();

      saveMenu.classList.remove("visible");
      saveMenu.classList.add("hidden");

      requestAnimationFrame(() => {
        game.classList.remove("hidden");
        game.classList.add("visible");
      });
    });
  }

  /* ===== GLOBAL CLICK SOUND (ALL BUTTONS) ===== */
  document.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      playClick();
    });
  });

});
