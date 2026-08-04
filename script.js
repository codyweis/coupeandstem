/* Coupe & Stem — light interactions */
(function () {
  "use strict";

  /* Sticky nav background on scroll */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    if (window.scrollY > 40) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu toggle */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("mobileMenu");
  var setMenu = function (open) {
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
  };
  toggle.addEventListener("click", function () {
    setMenu(menu.hidden);
  });
  menu.addEventListener("click", function (e) {
    if (e.target.tagName === "A") setMenu(false);
  });

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Current year in footer */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Contact modal */
  var modal = document.getElementById("contactModal");
  var openBtn = document.getElementById("contactOpen");
  if (modal && openBtn) {
    var form = document.getElementById("contactForm");
    var statusEl = document.getElementById("contactStatus");
    var lastFocused = null;

    var openModal = function () {
      lastFocused = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      var first = modal.querySelector("input, textarea");
      if (first) first.focus();
    };
    var closeModal = function () {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    };

    openBtn.addEventListener("click", openModal);
    modal.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var submitBtn = form.querySelector('button[type="submit"]');
        statusEl.className = "contact-form__status";
        statusEl.textContent = "Sending…";
        if (submitBtn) submitBtn.disabled = true;

        fetch(form.action, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form)
        })
          .then(function (r) { return r.json(); })
          .then(function (data) {
            if (data.success === true || data.success === "true") {
              statusEl.className = "contact-form__status is-ok";
              statusEl.textContent = "Thanks — we'll be in touch soon.";
              form.reset();
            } else {
              statusEl.className = "contact-form__status is-error";
              statusEl.textContent = data.message || "Something went wrong. Please email contact@coupeandstem.com.";
            }
          })
          .catch(function () {
            statusEl.className = "contact-form__status is-error";
            statusEl.textContent = "Network error. Please email contact@coupeandstem.com.";
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
          });
      });
    }
  }
})();
