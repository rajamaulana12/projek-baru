/* ==========================================================================
   Raka Pratama — Portfolio
   Interaksi: tema, menu mobile, scrollspy, reveal, counter, typing,
   filter proyek, validasi form, dan tombol kembali ke atas.
   ========================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     1. Tema terang / gelap
     ---------------------------------------------------------------------- */
  const themeToggle = $("[data-theme-toggle]");
  const metaTheme = $('meta[name="theme-color"]');

  const getSavedTheme = () => {
    try { return localStorage.getItem("theme"); } catch { return null; }
  };

  const syncThemeUI = () => {
    if (!themeToggle) return;
    const isDark = root.dataset.theme === "dark";
    const label = isDark ? "Aktifkan tema terang" : "Aktifkan tema gelap";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#0b0b10" : "#f6f4ee");
  };

  syncThemeUI();

  themeToggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* abaikan */ }
    syncThemeUI();
  });

  // Ikuti preferensi sistem selama pengguna belum memilih tema sendiri.
  const lightQuery = window.matchMedia("(prefers-color-scheme: light)");
  lightQuery.addEventListener?.("change", (event) => {
    if (getSavedTheme()) return;
    root.dataset.theme = event.matches ? "light" : "dark";
    syncThemeUI();
  });

  /* ----------------------------------------------------------------------
     2. Menu mobile
     ---------------------------------------------------------------------- */
  const header = $("[data-header]");
  const menuToggle = $("[data-menu-toggle]");
  const primaryNav = $("#primary-nav");
  const mobileQuery = window.matchMedia("(max-width: 860px)");

  const setMenu = (open) => {
    if (!header || !menuToggle) return;
    header.classList.toggle("nav-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    document.body.classList.toggle("menu-open", open);
  };

  menuToggle?.addEventListener("click", () => {
    setMenu(!header.classList.contains("nav-open"));
  });

  primaryNav?.addEventListener("click", (event) => {
    if (event.target.closest("a") && header.classList.contains("nav-open")) setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (!header?.classList.contains("nav-open")) return;
    if (!event.target.closest(".site-header")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !header?.classList.contains("nav-open")) return;
    setMenu(false);
    menuToggle?.focus();
  });

  mobileQuery.addEventListener?.("change", (event) => {
    if (!event.matches) setMenu(false);
  });

  /* ----------------------------------------------------------------------
     3. Header, scrollspy & tombol ke atas
     ---------------------------------------------------------------------- */
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");
  const toTop = $("[data-to-top]");
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;

    header?.classList.toggle("is-scrolled", y > 10);
    toTop?.classList.toggle("is-visible", y > 700);

    let current = sections[0]?.id ?? "";
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= 140) current = section.id;
    });

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });

  onScroll();

  toTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ----------------------------------------------------------------------
     4. Animasi reveal saat masuk viewport
     ---------------------------------------------------------------------- */
  const revealElements = $$("[data-reveal]");

  // Beri jeda bertingkat untuk elemen dalam satu grup.
  $$("[data-reveal-group]").forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      if (!child.hasAttribute("data-reveal")) return;
      child.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 80}ms`);
    });
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ----------------------------------------------------------------------
     5. Counter statistik
     ---------------------------------------------------------------------- */
  const counters = $$("[data-count]");

  const animateCounter = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  /* ----------------------------------------------------------------------
     6. Efek mengetik pada hero
     ---------------------------------------------------------------------- */
  const typedEl = $("[data-typed]");
  const roles = ["Frontend Developer", "UI/UX Designer", "Creative Coder"];

  if (typedEl) {
    if (prefersReducedMotion) {
      typedEl.textContent = roles[0];
    } else {
      let roleIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const type = () => {
        const current = roles[roleIndex];
        charIndex += deleting ? -1 : 1;
        typedEl.textContent = current.slice(0, charIndex);

        let delay = deleting ? 45 : 90;

        if (!deleting && charIndex === current.length) {
          deleting = true;
          delay = 1800;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          delay = 400;
        }

        window.setTimeout(type, delay);
      };

      window.setTimeout(type, 900);
    }
  }

  /* ----------------------------------------------------------------------
     7. Filter proyek
     ---------------------------------------------------------------------- */
  const filterButtons = $$("[data-filter]");
  const projectCards = $$("[data-project]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;

        if (show && !prefersReducedMotion && card.animate) {
          card.animate(
            [
              { opacity: 0, transform: "translateY(12px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          );
        }
      });
    });
  });

  /* ----------------------------------------------------------------------
     8. Validasi form kontak (demo — tanpa backend)
     ---------------------------------------------------------------------- */
  const form = $("#contact-form");

  if (form) {
    const statusEl = $("[data-form-status]", form);
    const submitLabel = $("[data-submit-label]", form);
    const submitBtn = form.querySelector('button[type="submit"]');

    const fields = [
      {
        el: $("#name", form),
        error: $("#name-error", form),
        validate: (value) => value.trim().length >= 2 || "Nama minimal 2 karakter."
      },
      {
        el: $("#email", form),
        error: $("#email-error", form),
        validate: (value) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) || "Masukkan alamat email yang valid."
      },
      {
        el: $("#message", form),
        error: $("#message-error", form),
        validate: (value) =>
          value.trim().length >= 10 || "Ceritakan sedikit lebih detail (minimal 10 karakter)."
      }
    ].filter((field) => field.el && field.error);

    const validateField = (field) => {
      const result = field.validate(field.el.value);
      const message = result === true ? "" : result;
      field.error.textContent = message;
      field.el.setAttribute("aria-invalid", message ? "true" : "false");
      return !message;
    };

    fields.forEach((field) => {
      field.el.addEventListener("input", () => {
        if (statusEl) {
          statusEl.textContent = "";
          statusEl.classList.remove("is-success");
        }
        if (field.el.getAttribute("aria-invalid") === "true") validateField(field);
      });

      field.el.addEventListener("blur", () => {
        if (field.el.value.trim()) validateField(field);
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-success");
      }

      const invalidFields = fields.filter((field) => !validateField(field));

      if (invalidFields.length > 0) {
        invalidFields[0].el.focus();
        if (statusEl) statusEl.textContent = "Mohon periksa kembali isian yang ditandai.";
        return;
      }

      // Simulasi pengiriman. Ganti dengan fetch() ke API / Formspree milikmu.
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Mengirim...";

      window.setTimeout(() => {
        form.reset();
        fields.forEach((field) => field.el.setAttribute("aria-invalid", "false"));
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Kirim Pesan";
        if (statusEl) {
          statusEl.textContent = "Terima kasih! Pesanmu sudah terkirim (demo). Saya akan membalas secepatnya.";
          statusEl.classList.add("is-success");
        }
      }, 900);
    });
  }

  /* ----------------------------------------------------------------------
     9. Tahun di footer
     ---------------------------------------------------------------------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
