/* ============================================================
   sketchbook portfolio — page turning, artwork previews, form
   ============================================================ */
(() => {
  "use strict";

  const order = ["work", "more", "about", "contact"];
  const spreads = Array.from(document.querySelectorAll(".spread"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const stage = document.getElementById("stage");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const pageCount = document.getElementById("pageCount");
  const fxLayer = document.getElementById("fxLayer");
  const bookEl = document.querySelector(".book");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileView = window.matchMedia("(max-width: 860px)");

  let index = 0;
  let busy = false;
  let lastTrigger = null;
  let turnTimer = 0;
  let turnSafety = 0;

  pageCount.setAttribute("aria-live", "polite");

  /* ------------------------------------------------------------
     sparkle burst
  ------------------------------------------------------------ */
  const GLYPHS = ["✦", "✧", "★", "♡", "✿", "✶"];
  const COLORS = ["#ffd45e", "#f8c4dc", "#8ed6c3", "#bfe6fa", "#fff4bd", "#f3a7c6"];

  function spawnSparkles(x, y, count = 7) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "fx-sparkle";
      spark.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      spark.style.left = `${x + (Math.random() - 0.5) * 130}px`;
      spark.style.top = `${y + (Math.random() - 0.5) * 70}px`;
      spark.style.fontSize = `${12 + Math.random() * 18}px`;
      spark.style.color = COLORS[i % COLORS.length];
      spark.style.setProperty("--dx", `${Math.random() * 170 - 85}px`);
      spark.style.setProperty("--dy", `${-55 - Math.random() * 100}px`);
      spark.style.animationDelay = `${Math.random() * 0.12}s`;
      spark.style.rotate = `${Math.random() * 90}deg`;
      fxLayer.appendChild(spark);
      window.setTimeout(() => spark.remove(), 1300);
    }
  }

  function sparkleAt(el, count) {
    const rect = el.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, count);
  }

  /* ------------------------------------------------------------
     page state
  ------------------------------------------------------------ */
  function applyState(nextIndex) {
    index = nextIndex;

    spreads.forEach((spread, i) => {
      const active = i === nextIndex;
      spread.classList.toggle("is-active", active);
      spread.classList.remove("is-visible", "is-holding");
      delete spread.dataset.hold;
      spread.style.zIndex = "";
      spread.style.pointerEvents = "";
      spread.getAnimations().forEach((anim) => anim.cancel());
      spread.setAttribute("aria-hidden", active ? "false" : "true");
      if (active) spread.removeAttribute("inert");
      else spread.setAttribute("inert", "");
    });

    stage.querySelectorAll(".flip-sheet").forEach((sheet) => sheet.remove());

    const rings = document.querySelector(".rings");
    if (rings) rings.style.opacity = "1";

    dots.forEach((dot, i) => {
      const active = i === nextIndex;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "page");
      else dot.removeAttribute("aria-current");
    });

    pageCount.textContent = `page ${nextIndex + 1} / ${order.length}`;
    prevBtn.disabled = nextIndex === 0;
    nextBtn.disabled = nextIndex === order.length - 1;
    busy = false;
    stage.classList.remove("is-turning");
    window.clearTimeout(turnSafety);

    const keepFocus = lastTrigger && (
      lastTrigger.matches(".dot") ||
      (lastTrigger.matches(".pager-btn") && !lastTrigger.disabled)
    );
    if (lastTrigger && !keepFocus) {
      spreads[nextIndex].focus({ preventScroll: true });
    }
    lastTrigger = null;
  }

  function cloneForFlip(page) {
    const clone = page.cloneNode(true);
    clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    clone.querySelectorAll("a, button, input, textarea, select").forEach((el) => {
      el.setAttribute("tabindex", "-1");
    });
    clone.setAttribute("aria-hidden", "true");
    clone.setAttribute("inert", "");
    return clone;
  }

  function makeFlipSheet(frontPage, backPage, dir) {
    const sheet = document.createElement("div");
    sheet.className = `flip-sheet ${dir > 0 ? "flip-sheet--forward" : "flip-sheet--backward"}`;
    sheet.setAttribute("aria-hidden", "true");

    const front = document.createElement("div");
    front.className = "flip-sheet__face flip-sheet__front";
    front.appendChild(cloneForFlip(frontPage));

    const back = document.createElement("div");
    back.className = "flip-sheet__face flip-sheet__back";
    back.appendChild(cloneForFlip(backPage));

    sheet.append(front, back);
    return sheet;
  }

  function goTo(target) {
    const nextIndex = typeof target === "number" ? target : order.indexOf(target);
    if (nextIndex < 0 || nextIndex === index || busy) {
      lastTrigger = null;
      return;
    }

    const dir = nextIndex > index ? 1 : -1;
    const current = spreads[index];
    const next = spreads[nextIndex];
    const isMobile = mobileView.matches;

    if (reducedMotion.matches) {
      applyState(nextIndex);
      return;
    }

    busy = true;
    stage.classList.add("is-turning");
    window.clearTimeout(turnTimer);
    turnTimer = window.setTimeout(() => stage.classList.remove("is-turning"), 1000);

    current.style.pointerEvents = "none";

    if (isMobile) {
      next.classList.add("is-visible");
      next.style.zIndex = "2";
      current.style.zIndex = "4";

      current.animate(
        [
          { opacity: 1, transform: "translateX(0)" },
          { opacity: 0, transform: `translateX(${dir > 0 ? "-20px" : "20px"})` }
        ],
        { duration: 280, easing: "cubic-bezier(.55,.03,.3,1)", fill: "both" }
      );

      next.animate(
        [
          { opacity: 0, transform: `translateX(${dir > 0 ? "24px" : "-24px"})` },
          { opacity: 1, transform: "translateX(0)" }
        ],
        { duration: 330, easing: "cubic-bezier(.62,.03,.28,1)", fill: "both" }
      );

      turnSafety = window.setTimeout(() => applyState(nextIndex), 340);
      return;
    }

    /* ---- desktop: one sheet really turns over the spine ---- */
    next.classList.add("is-visible");
    next.style.zIndex = "2";
    current.style.zIndex = "5";
    current.classList.add("is-holding");
    current.dataset.hold = dir > 0 ? "right" : "left";

    const frontPage = dir > 0
      ? current.querySelector(".page--right")
      : current.querySelector(".page--left");
    const backPage = dir > 0
      ? next.querySelector(".page--left")
      : next.querySelector(".page--right");

    const sheet = makeFlipSheet(frontPage, backPage, dir);
    stage.appendChild(sheet);

    sheet.animate(
      [
        { transform: "rotateY(0deg)", offset: 0 },
        { transform: `rotateY(${dir > 0 ? -90 : 90}deg)`, offset: 0.5 },
        { transform: `rotateY(${dir > 0 ? -180 : 180}deg)`, offset: 1 }
      ],
      { duration: 820, easing: "cubic-bezier(.62,.02,.3,1)", fill: "both" }
    );

    const rect = stage.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 5);

    window.clearTimeout(turnSafety);
    turnSafety = window.setTimeout(() => {
      sheet.remove();
      applyState(nextIndex);
    }, 830);
  }

  /* ------------------------------------------------------------
     navigation wiring
  ------------------------------------------------------------ */
  document.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", (event) => {
      lastTrigger = el;
      if (el.matches(".dot") || event.detail === 0) {
        el.focus({ preventScroll: true });
      }
      goTo(el.dataset.goto);
    });
  });

  prevBtn.addEventListener("click", () => {
    lastTrigger = prevBtn;
    goTo(index - 1);
  });
  nextBtn.addEventListener("click", () => {
    lastTrigger = nextBtn;
    goTo(index + 1);
  });

  document.addEventListener("keydown", (event) => {
    const lightbox = document.getElementById("lightbox");
    if (lightbox && lightbox.open) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = (event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || event.target.isContentEditable) return;

    /* don't turn pages while the visitor is still up on the landing page */
    const bookBox = bookEl.getBoundingClientRect();
    if (bookBox.top > window.innerHeight * .85 || bookBox.bottom < 60) return;

    if (event.key === "ArrowLeft" && index > 0) {
      lastTrigger = prevBtn;
      goTo(index - 1);
    }
    if (event.key === "ArrowRight" && index < order.length - 1) {
      lastTrigger = nextBtn;
      goTo(index + 1);
    }
  });

  /* ------------------------------------------------------------
     artwork lightbox
  ------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxArt = document.getElementById("lightboxArt");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxMeta = document.getElementById("lightboxMeta");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxLink = document.getElementById("lightboxLink");
  const closeLightbox = lightbox.querySelector(".lightbox__close");

  document.querySelectorAll("button.art-card").forEach((card) => {
    card.addEventListener("click", () => {
      const visual = card.querySelector(".art-visual");
      const art = visual?.firstElementChild;
      if (!art) return;
      lightboxArt.replaceChildren(art.cloneNode(true));
      lightboxArt.style.backgroundColor = getComputedStyle(visual).backgroundColor;
      lightboxTitle.textContent = `${card.dataset.title}, ${card.dataset.year}`;
      lightboxMeta.textContent = `— a ${card.dataset.media || "digital"} illustration by Vii`;
      lightboxDesc.textContent = card.dataset.desc;
      const url = card.dataset.url;
      if (url) {
        lightboxLink.href = url;
        lightboxLink.hidden = false;
      } else {
        lightboxLink.hidden = true;
      }
      lightbox.showModal();
      sparkleAt(card, 6);
    });
  });

  closeLightbox.addEventListener("click", () => lightbox.close());

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("close", () => {
    lightboxArt.innerHTML = "";
    lightboxArt.style.backgroundColor = "";
  });

  /* ------------------------------------------------------------
     demo contact form
  ------------------------------------------------------------ */
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");
  let successTimer = 0;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    success.hidden = false;
    window.clearTimeout(successTimer);
    successTimer = window.setTimeout(() => { success.hidden = true; }, 7000);
    sparkleAt(form.querySelector(".send-btn"), 11);
    form.reset();
  });

  /* ------------------------------------------------------------ */
  applyState(0);
})();
