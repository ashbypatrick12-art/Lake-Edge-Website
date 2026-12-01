/* Lake Edge — small, dependency-free interactions */
(function () {
  "use strict";

  /* ---- header: solid on scroll ---------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 24) header.classList.add("is-solid");
      else header.classList.remove("is-solid");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- mobile navigation ---------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    var closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---- reveal on scroll ------------------------------------------------ */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  /* ---- gallery filtering ---------------------------------------------- */
  var filterBar = document.querySelector(".filter-bar");
  var gallery = document.querySelector(".gallery");
  if (filterBar && gallery) {
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var filter = btn.getAttribute("data-filter");
      filterBar.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      gallery.querySelectorAll("figure").forEach(function (fig) {
        var cat = fig.getAttribute("data-category") || "";
        fig.hidden = filter !== "all" && cat !== filter;
      });
    });
  }

  /* ---- lightbox -------------------------------------------------------- */
  var figures = Array.prototype.slice.call(document.querySelectorAll(".gallery figure"));
  if (figures.length && gallery) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Property photograph");
    box.innerHTML =
      '<button class="lightbox__close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lightbox__nav lightbox__nav--prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<img alt="">' +
      '<button class="lightbox__nav lightbox__nav--next" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<p class="lightbox__cap"></p>';
    document.body.appendChild(box);

    var bigImg = box.querySelector("img");
    var cap = box.querySelector(".lightbox__cap");
    var index = 0;
    var lastFocus = null;

    var visible = function () {
      return figures.filter(function (f) { return !f.hidden; });
    };

    var render = function () {
      var list = visible();
      if (!list.length) return;
      if (index < 0) index = list.length - 1;
      if (index >= list.length) index = 0;
      var fig = list[index];
      var img = fig.querySelector("img");
      bigImg.src = img.currentSrc || img.src;
      bigImg.alt = img.alt || "";
      var c = fig.querySelector("figcaption");
      cap.textContent = c ? c.textContent.trim() : "";
    };

    var open = function (fig) {
      var list = visible();
      index = list.indexOf(fig);
      lastFocus = document.activeElement;
      render();
      box.classList.add("is-open");
      document.body.style.overflow = "hidden";
      box.querySelector(".lightbox__close").focus();
    };

    var close = function () {
      box.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };

    figures.forEach(function (fig) {
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", "Open photo" + (fig.querySelector("figcaption") ? ": " + fig.querySelector("figcaption").textContent.trim() : ""));
      fig.addEventListener("click", function () { open(fig); });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(fig); }
      });
    });

    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { index--; render(); });
    box.querySelector(".lightbox__nav--next").addEventListener("click", function () { index++; render(); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") { index--; render(); }
      if (e.key === "ArrowRight") { index++; render(); }
    });
  }

  /* ---- enquiry composer -> WhatsApp ----------------------------------- */
  var form = document.querySelector("[data-enquiry-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var get = function (n) {
        var el = form.elements[n];
        return el ? String(el.value || "").trim() : "";
      };
      var lines = ["Hello Lake Edge, I would like to enquire about a stay."];
      if (get("room")) lines.push("Accommodation: " + get("room"));
      if (get("checkin")) lines.push("Arrival: " + get("checkin"));
      if (get("nights")) lines.push("Nights: " + get("nights"));
      if (get("guests")) lines.push("Guests: " + get("guests"));
      if (get("name")) lines.push("Name: " + get("name"));
      if (get("message")) lines.push("Notes: " + get("message"));
      var url = "https://wa.me/18182135879?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  }
})();
