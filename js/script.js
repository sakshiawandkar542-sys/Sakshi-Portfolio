/* Interactive behaviours for the academic portfolio. */
(() => {
  "use strict";

  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("mobileMenuToggle");
  const backdrop = document.getElementById("sidebarBackdrop");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const backToTop = document.getElementById("backToTop");

  function closeMenu() {
    sidebar.classList.remove("open");
    backdrop.classList.remove("show");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.innerHTML = '<i class="bi bi-list"></i>';
  }
  function toggleMenu() {
    const open = !sidebar.classList.contains("open");
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menuToggle.innerHTML = open ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
  }
  menuToggle.addEventListener("click", toggleMenu);
  backdrop.addEventListener("click", closeMenu);
  navLinks.forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

  // Reveal elements as they enter the viewport.
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        entry.target.closest(".section-tint")?.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  // Highlight the navigation item for the visible section.
  const sections = [...document.querySelectorAll("main section[id]")];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  sections.forEach(section => sectionObserver.observe(section));

  // Hero typing effect.
  const typed = document.getElementById("typedText");
  const roles = ["Research Scholar", "Assistant Professor", "Materials Researcher", "Academic Professional"];
  let roleIndex = 0, charIndex = roles[0].length, deleting = true;
  function typeLoop() {
    const current = roles[roleIndex];
    if (deleting) {
      charIndex--;
      typed.textContent = current.slice(0, Math.max(0, charIndex));
      if (charIndex <= 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
      setTimeout(typeLoop, 55);
    } else {
      const next = roles[roleIndex];
      charIndex++;
      typed.textContent = next.slice(0, charIndex);
      if (charIndex >= next.length) { deleting = true; setTimeout(typeLoop, 1450); }
      else setTimeout(typeLoop, 85);
    }
  }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(typeLoop, 1700);

  // Count-up numbers. Values are intentionally set to zero until verified.
  const counters = document.querySelectorAll(".counter");
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target || 0);
      const duration = 1000;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(target * progress).toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: .6 });
  counters.forEach(counter => counterObserver.observe(counter));

  // Back-to-top visibility.
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 500);
  }, { passive: true });
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Contact form: prepare a mailto draft. Set the destination below.
  const CONTACT_EMAIL = "ADD-YOUR-EMAIL@example.com";
  const form = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (CONTACT_EMAIL.includes("ADD-YOUR-EMAIL")) {
      formNote.textContent = "Please add your professional email in js/script.js (CONTACT_EMAIL) before using this form.";
      formNote.style.color = "#b45309";
      return;
    }
    const data = new FormData(form);
    const subject = encodeURIComponent(data.get("subject"));
    const body = encodeURIComponent(`Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    formNote.textContent = "Your email application should open with the message prepared.";
    formNote.style.color = "#16834a";
  });

  document.getElementById("currentYear").textContent = new Date().getFullYear();
})();
