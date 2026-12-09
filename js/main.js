/* ==========================================================================
   Nathan Brubaker: Portfolio interactions
   Progressive enhancement only; the page reads fine without JS.
   ========================================================================== */
(() => {
  "use strict";

  const doc = document.documentElement;
  doc.classList.add("js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = window.matchMedia("(min-width: 901px)");

  /* ---------- 1. Top bar state ---------- */
  const topbar = document.getElementById("topbar");

  let raf = null;
  const render = () => {
    raf = null;
    topbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", () => { raf ??= requestAnimationFrame(render); }, { passive: true });
  render();

  /* ---------- 3. Reveal sections as they scroll into view ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty("--d", `${n++ * 110}ms`);   // stagger items entering together
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- 4. Active nav link ---------- */
  const navLinks = [...document.querySelectorAll(".nav a")];
  if ("IntersectionObserver" in window) {
    const navIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            const on = a.getAttribute("href") === `#${entry.target.id}`;
            a.classList.toggle("is-active", on);
            if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((s) => navIO.observe(s));
  }

  /* ---------- 5. Mobile menu (focus moves in, page behind is inert) ---------- */
  const menuBtn = document.getElementById("menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const menuLabel = menuBtn.querySelector(".menu-btn__label");
  const main = document.getElementById("main");
  const isOpen = () => menuBtn.getAttribute("aria-expanded") === "true";
  const setMenu = (open, { returnFocus = false } = {}) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuLabel.textContent = open ? "Close" : "Menu";
    doc.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    main.inert = open;
    if (open) {
      mobileNav.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        mobileNav.classList.add("is-open");
        mobileNav.querySelector("a").focus();
      }));
    } else {
      mobileNav.classList.remove("is-open");
      setTimeout(() => { if (!isOpen()) mobileNav.hidden = true; }, reduceMotion ? 0 : 350);
      if (returnFocus) menuBtn.focus();
    }
  };
  menuBtn.addEventListener("click", () => setMenu(!isOpen(), { returnFocus: true }));
  mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) setMenu(false, { returnFocus: true });
  });
  desktop.addEventListener("change", (e) => { if (e.matches && isOpen()) setMenu(false); });

  /* ---------- 6. Skills banner pause/play ---------- */
  const ticker = document.getElementById("ticker");
  const tickerToggle = document.getElementById("ticker-toggle");
  if (ticker && tickerToggle) {
    tickerToggle.addEventListener("click", () => {
      const paused = ticker.classList.toggle("is-paused");
      tickerToggle.setAttribute("aria-pressed", String(paused));
      tickerToggle.textContent = paused ? "Play" : "Pause";
    });
  }

  /* ---------- 7. Accordion (one open at a time) ---------- */
  document.querySelectorAll("[data-accordion]").forEach((acc) => {
    const items = [...acc.querySelectorAll(".acc")];
    const sync = (item, open) => {
      item.classList.toggle("is-open", open);
      item.querySelector(".acc__btn").setAttribute("aria-expanded", String(open));
    };
    items.forEach((item) => {
      const btn = item.querySelector(".acc__btn");
      sync(item, btn.getAttribute("aria-expanded") === "true");
      btn.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        items.forEach((other) => sync(other, other === item ? willOpen : false));
      });
    });
  });

  /* ---------- 8. Highlights carousel ---------- */
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    const slides = [...root.querySelectorAll(".slide")];
    const section = root.closest("section");
    const counter = section.querySelector("[data-current]");
    let index = 0;

    const show = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        const active = k === index;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", String(!active));
        s.inert = !active;
      });
      counter.textContent = String(index + 1);
    };

    slides.forEach((s) => { s.hidden = false; });
    show(0);
    section.querySelector("[data-prev]").addEventListener("click", () => show(index - 1));
    section.querySelector("[data-next]").addEventListener("click", () => show(index + 1));
    section.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  });

  /* ---------- 9. Copy email (announced to screen readers) ---------- */
  const status = document.getElementById("copy-status");
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add("is-copied");
        btn.textContent = "Email copied";
      } catch {
        btn.textContent = "Press Ctrl+C to copy";
      }
      if (status) status.textContent = btn.textContent;
      setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.textContent = original;
        if (status) status.textContent = "";
      }, 2000);
    });
  });

  /* ---------- 10. Year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
