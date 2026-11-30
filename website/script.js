/* CardCrawler showcase — no dependencies, no build step. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Year in the footer. */
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  /* Header/scroll state and the thin progress line. */
  var header = document.getElementById("siteHeader");
  var progress = document.getElementById("scrollBar");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("scrolled", y > 24);
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var value = max > 0 ? Math.min(1, y / max) : 0;
      progress.style.transform = "scaleX(" + value.toFixed(4) + ")";
    }
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* Reveal sections as they enter the viewport. */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function showAll() {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -7% 0px"
    });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  reducedMotion.addEventListener("change", function (event) {
    if (event.matches) {
      showAll();
    }
  });

  /* A faint field of ASCII glyphs behind everything. */
  var field = document.getElementById("asciiField");
  var buildTimer = 0;

  function buildAsciiField() {
    if (!field) {
      return;
    }
    if (window.innerWidth < 420 || reducedMotion.matches) {
      field.textContent = "";
      return;
    }

    var cellWidth = 14;
    var cellHeight = 18;
    var cols = Math.min(132, Math.ceil(window.innerWidth / cellWidth));
    var rows = Math.max(24, Math.ceil(window.innerHeight / cellHeight));
    var glyphs = "\u00b7.:+*#%&/\\|=~^<>";
    var seed = 0x9e3779b9;
    var out = [];

    function random() {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) / 4294967296;
    }

    for (var y = 0; y < rows; y += 1) {
      var line = "";
      for (var x = 0; x < cols; x += 1) {
        if (random() < 0.12) {
          line += glyphs.charAt(Math.floor(random() * glyphs.length));
        } else {
          line += " ";
        }
      }
      out.push(line);
    }

    field.textContent = out.join("\n");
  }

  buildAsciiField();
  window.addEventListener("resize", function () {
    window.clearTimeout(buildTimer);
    buildTimer = window.setTimeout(buildAsciiField, 220);
  }, { passive: true });

  /* Soft lantern glow following a precise pointer. */
  var glow = document.querySelector(".cursor-glow");
  if (glow && !reducedMotion.matches && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", function (event) {
      root.style.setProperty("--mx", event.clientX + "px");
      root.style.setProperty("--my", event.clientY + "px");
      glow.style.opacity = "1";
    }, { passive: true });

    document.addEventListener("pointerleave", function () {
      glow.style.opacity = "0";
    });
  }
}());
