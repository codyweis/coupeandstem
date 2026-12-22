/* Coupe & Stem */
(function () {
  "use strict";

  var intro = document.getElementById("top");
  var nav = document.getElementById("nav");
  var quickbar = document.getElementById("quickbar");

  /* Mark the nav link for the section in view */
  var spyLinks = document.querySelectorAll("a[data-spy]");
  if (spyLinks.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        spyLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-12% 0px -84% 0px" });
    ["menu", "location", "hours"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* Menu "Coming soon": fades in the first time it is scrolled to. It is only
     hidden from here, so without this script the text simply shows. */
  var soon = document.getElementById("menuSoon");
  if (soon && "IntersectionObserver" in window && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    soon.classList.add("is-waiting");
    var soonSeen = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      soon.classList.remove("is-waiting");
      soonSeen.disconnect();
    }, { rootMargin: "0px 0px -20% 0px" });
    soonSeen.observe(soon);
  }

  /* In-page links: fade out, jump straight to the section, fade back in.
     Nothing scrolls past, so the pour only plays for people who scroll. */
  var root = document.documentElement;
  var jumpTimer = null;
  var startPour = null;            /* set by the intro animation below */
  var BUTTON_POUR_RATE = 1.7;      /* a button plays the pour this much faster than a scroll does */
  var POUR_BEFORE_JUMP_MS = 680;   /* at that rate: drink is full and the olive has landed */
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var id = link.getAttribute("href").slice(1);
    var target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();

    var land = function () {
      var y = id === "top" ? 0 : target.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo(0, y);
      if (window.history && history.replaceState) history.replaceState(null, "", id === "top" ? location.pathname : "#" + id);
      root.classList.remove("is-jumping");
    };

    clearTimeout(jumpTimer);
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { land(); return; }
    var fade = function () {
      root.classList.add("is-jumping");
      jumpTimer = setTimeout(land, 230);
    };
    /* A button in the intro pours the drink first, then leaves. */
    if (startPour && intro && intro.contains(link) && startPour(BUTTON_POUR_RATE)) jumpTimer = setTimeout(fade, POUR_BEFORE_JUMP_MS);
    else fade();
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Intro animation. On load the vine grows up the stem and the leaf opens
     (time-based). The first scroll then pours the drink. With reduced motion the
     logo is simply shown complete, glass full. */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var live = intro && !reduceMotion;
  if (live) intro.classList.add("intro--live");

  var byId = function (id) { return document.getElementById(id); };
  var drink = byId("drink"), stream = byId("stream"), vine = byId("vine"), leaf = byId("leaf"), hint = byId("introHint");

  /* inside edge of the bowl, top to bottom, in logo coordinates */
  var WALL_L = [[491.5,440],[492,448],[494,456],[496.5,464],[501,472],[507,480],[514.5,488],[524,496],[536,504],[552,512],[575,520],[594,528],[603,536],[609.5,544],[614.5,552],[617.5,560],[620,568],[621.5,576],[622.5,584],[624,600],[625.5,616],[626.5,624]];
  var WALL_R = [[757.5,440],[757,448],[756.5,456],[754.5,464],[750,472],[744.5,480],[737.5,488],[727.5,496],[715.5,504],[699.5,512],[677,520],[659,528],[651,536],[644,544],[637,552],[634,560],[632,568],[630,576],[629,584],[628,600],[627,616],[626,624]];
  var FULL = 447, EMPTY = 624, STREAM_TOP = 240;

  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };

  var wallAt = function (wall, y) {
    for (var i = 1; i < wall.length; i++) {
      if (y <= wall[i][1]) {
        var a = wall[i - 1], b = wall[i];
        return a[0] + (b[0] - a[0]) * ((y - a[1]) / (b[1] - a[1]));
      }
    }
    return wall[wall.length - 1][0];
  };
  var drawDrink = function (level) {
    var pts = [wallAt(WALL_L, level).toFixed(1) + "," + level.toFixed(1)], i;
    for (i = 0; i < WALL_L.length; i++) if (WALL_L[i][1] > level) pts.push(WALL_L[i].join(","));
    for (i = WALL_R.length - 1; i >= 0; i--) if (WALL_R[i][1] > level) pts.push(WALL_R[i].join(","));
    pts.push(wallAt(WALL_R, level).toFixed(1) + "," + level.toFixed(1));
    drink.setAttribute("points", pts.join(" "));
  };

  /* vine and leaf */
  var setGrowth = function (t) {
    var v = ease(seg(t, 0.1, 0.68));
    vine.style.strokeDasharray = "1";
    vine.style.strokeDashoffset = (1 - v).toFixed(4);
    var l = easeOut(seg(t, 0.6, 1));
    var s = 0.2 + 0.8 * l, r = -28 * (1 - l);
    leaf.setAttribute("transform", "translate(748 408) rotate(" + r.toFixed(2) + ") scale(" + s.toFixed(4) + ") translate(-748 -408)");
    leaf.setAttribute("opacity", seg(t, 0.6, 0.72).toFixed(3));
  };

  /* The pour: starts on the first scroll and plays through on its own.
     Stream, fast fill, then the olive lands with a small splash. */
  var olive = byId("olive"), drops = intro ? intro.querySelectorAll(".drop") : [];
  var OLIVE_X = 598, OLIVE_REST = 509;
  var DROPS = [[-1.6, 1.3], [-0.9, 2.0], [-0.3, 1.5], [0.4, 2.1], [1.0, 1.6], [1.7, 1.2]];
  var POUR_MS = 1500, pourStart = null, pourFrame = null, pourRate = 1;

  var setPour = function (ms) {
    var fill = ease(seg(ms, 120, 720));
    var hit = seg(ms, 760, 800);
    var level = EMPTY - (EMPTY - FULL) * fill - 4 * hit;
    drawDrink(level);
    drink.setAttribute("opacity", fill > 0.001 ? 0.92 : 0);

    var head = Math.pow(seg(ms, 0, 140), 2);
    var tail = Math.pow(seg(ms, 640, 800), 2);
    stream.setAttribute("y1", (STREAM_TOP + (level - STREAM_TOP) * tail).toFixed(1));
    stream.setAttribute("y2", (STREAM_TOP + (level - STREAM_TOP) * head).toFixed(1));
    stream.setAttribute("opacity", ms > 0 && ms < 800 ? 1 : 0);

    /* olive: falls, hits the surface as the pour ends, sinks to the bottom */
    var fall = Math.pow(seg(ms, 520, 780), 2);
    var sink = easeOut(seg(ms, 780, 1300));
    var oy = 250 + (FULL - 250) * fall + (OLIVE_REST - FULL) * sink;
    var rot = -80 * (1 - fall) - 14 * sink;
    olive.setAttribute("transform", "translate(" + OLIVE_X + " " + oy.toFixed(1) + ") rotate(" + rot.toFixed(1) + ")");
    olive.setAttribute("opacity", ms >= 520 ? seg(ms, 520, 580).toFixed(2) : 0);

    var t = seg(ms, 780, 1250);
    for (var i = 0; i < drops.length; i++) {
      var d = DROPS[i];
      drops[i].setAttribute("cx", (OLIVE_X + d[0] * 46 * t).toFixed(1));
      drops[i].setAttribute("cy", (FULL - 4 - d[1] * 70 * t + 150 * t * t).toFixed(1));
      drops[i].setAttribute("opacity", t > 0 && t < 1 ? (1 - t * t).toFixed(2) : 0);
    }
  };

  var pourTick = function (now) {
    if (pourStart === null) pourStart = now;
    var ms = (now - pourStart) * pourRate;
    setPour(Math.min(ms, POUR_MS));
    pourFrame = ms < POUR_MS ? window.requestAnimationFrame(pourTick) : null;
  };

  var poured = false;
  /* returns true if a pour was started (false if the glass is already full) */
  startPour = function (rate) {
    if (!live || poured) return false;
    poured = true;
    pourRate = rate || 1;
    pourStart = null;
    pourFrame = window.requestAnimationFrame(pourTick);
    return true;
  };
  var render = function () {
    var r = intro.getBoundingClientRect();
    var vh = window.innerHeight;
    var past = r.bottom < vh * 0.5;
    if (nav) nav.classList.toggle("is-on", past);
    if (quickbar) quickbar.classList.toggle("is-on", past);
    if (!live) return;

    var scrolled = -r.top;
    if (hint) hint.classList.toggle("is-off", scrolled > 8);
    if (!poured && scrolled > 8) {
      startPour();
    } else if (poured && scrolled <= 0) {
      /* back at the very top: empty the glass so it can pour again */
      poured = false;
      if (pourFrame) window.cancelAnimationFrame(pourFrame);
      pourFrame = null;
      setPour(0);
    }
  };

  if (drink) drawDrink(FULL);

  if (live) {
    setPour(0);
    var GROW_MS = 2400, start = null;
    setGrowth(0);
    var tick = function (now) {
      if (start === null) start = now;
      var t = clamp((now - start) / GROW_MS);
      setGrowth(t);
      if (t < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }

  if (intro) {
    var ticking = false;
    var requestRender = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; render(); });
    };
    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", requestRender);
    render();
  }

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
      /* Focus the dialog itself, not a field: focusing an input would pop
         the on-screen keyboard on phones before the form is even seen. */
      var dialog = modal.querySelector(".modal__dialog");
      if (dialog) dialog.focus();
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
      var CONTACT_EMAIL = "contact@coupeandstem.com";
      var SEND_TIMEOUT_MS = 5000;   /* the form service can hang: give up and offer the email address */

      /* an email to us with what they typed already in it */
      var emailHref = function () {
        var val = function (name) { return form.elements[name].value.trim(); };
        var body = [val("message"), "", val("name"), val("email")].join("\n").replace(/\r?\n/g, "\r\n");
        return "mailto:" + CONTACT_EMAIL +
          "?subject=" + encodeURIComponent("Message from " + val("name")) +
          "&body=" + encodeURIComponent(body);
      };

      var showSendError = function (text) {
        var link = document.createElement("a");
        link.href = emailHref();
        /* refresh on click, in case they edited the form after the error */
        link.addEventListener("click", function () { link.href = emailHref(); });
        link.textContent = CONTACT_EMAIL;
        statusEl.className = "contact-form__status is-error";
        statusEl.textContent = text + " Email it to us instead: ";
        statusEl.appendChild(link);
      };

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var submitBtn = form.querySelector('button[type="submit"]');
        statusEl.className = "contact-form__status";
        statusEl.textContent = "Sending…";
        if (submitBtn) submitBtn.disabled = true;

        /* the limit covers the whole reply, not just its first byte */
        var abort = new AbortController();
        var timer = setTimeout(function () { abort.abort(); }, SEND_TIMEOUT_MS);

        fetch(form.action, {
          method: "POST",
          signal: abort.signal,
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
              showSendError("Something went wrong.");
            }
          })
          .catch(function () {
            showSendError("We couldn't confirm your message was sent.");
          })
          .finally(function () {
            clearTimeout(timer);
            if (submitBtn) submitBtn.disabled = false;
          });
      });
    }
  }
})();
