// Progressive enhancement only: without JavaScript the page is complete,
// in Polish, in the dark theme, with plain anchor navigation.
(function () {
  "use strict";

  var root = document.documentElement;
  var SITE_URL = "https://damiantomczyszyn.github.io/About-Me/";

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // Private mode or blocked storage: the choice lasts until the page is closed.
    }
  }

  function all(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function setMeta(selector, value) {
    all(selector).forEach(function (el) {
      el.setAttribute("content", value);
    });
  }

  /* Language -------------------------------------------------------------- */
  // The canonical link is created here, not in the HTML: it depends on the language,
  // and Google asks not to change an existing one with JavaScript.
  var canonical = document.head.appendChild(document.createElement("link"));
  canonical.rel = "canonical";

  function applyLang(lang, persist) {
    lang = lang === "en" ? "en" : "pl";
    root.lang = lang;

    var title = root.getAttribute("data-title-" + lang);
    var description = root.getAttribute("data-description-" + lang);
    var url = lang === "en" ? SITE_URL + "?lang=en" : SITE_URL;
    document.title = title;
    setMeta('meta[name="description"], meta[property="og:description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:url"]', url);
    setMeta('meta[property="og:locale"]', lang === "en" ? "en_GB" : "pl_PL");
    canonical.href = url;

    all("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-lang") === lang));
    });

    // Attributes can't be written as lang="pl" / lang="en" pairs.
    all("[data-label-pl]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-label-" + lang));
    });
    all("[data-alt-pl]").forEach(function (el) {
      el.setAttribute("alt", el.getAttribute("data-alt-" + lang));
    });

    if (!persist) return;
    save("dt-lang", lang);
    syncUrl();
  }

  // Keeps ?lang=en in the address in step with the language on screen.
  function syncUrl() {
    try {
      var here = new URL(location.href);
      if (root.lang === "en") here.searchParams.set("lang", "en");
      else here.searchParams.delete("lang");
      if (here.href !== location.href) history.replaceState(null, "", here);
    } catch (e) {
      // file:// or a sandboxed frame: the saved choice is enough.
    }
  }

  all("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-set-lang"), true);
    });
  });
  applyLang(root.lang, false);
  // A remembered choice of English goes into the address too, so a copied link opens in English.
  if (root.lang === "en") syncUrl();
  // Back and Forward change the address, not the language on screen.
  window.addEventListener("popstate", syncUrl);

  /* Skills table ---------------------------------------------------------- */
  // On phones the CSS turns the table into blocks, and Safari then stops announcing it
  // as a table. Explicit roles prevent that; HTML validators reject them in the markup.
  var ROLES = { TABLE: "table", THEAD: "rowgroup", TBODY: "rowgroup", TR: "row", TD: "cell" };
  all(".skills, .skills thead, .skills tbody, .skills tr, .skills th, .skills td").forEach(function (el) {
    el.setAttribute("role", ROLES[el.tagName] || (el.scope === "col" ? "columnheader" : "rowheader"));
  });

  /* Theme ----------------------------------------------------------------- */
  var themeBtn = document.querySelector("[data-theme-toggle]");

  function syncTheme() {
    var light = root.getAttribute("data-theme") === "light";
    themeBtn.setAttribute("aria-pressed", String(light));
    setMeta('meta[name="theme-color"]', light ? "#edf2f8" : "#0f172a");
  }

  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    save("dt-theme", next);
    syncTheme();
  });
  syncTheme();

  /* Things that depend on what is on screen -------------------------------- */
  if ("IntersectionObserver" in window) {
    var links = {};
    all('.nav a[href^="#"]').forEach(function (a) {
      links[a.getAttribute("href").slice(1)] = a;
    });

    var middle = null; // the section in the middle of the screen
    var atEnd = false; // on tall screens the last section never gets that far up
    var mark = function () {
      var current = atEnd ? "kontakt" : middle;
      Object.keys(links).forEach(function (id) {
        if (id === current) links[id].setAttribute("aria-current", "true");
        else links[id].removeAttribute("aria-current");
      });
    };
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) middle = entry.target.id;
        });
        mark();
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    new IntersectionObserver(
      function (entries) {
        atEnd = entries[entries.length - 1].intersectionRatio >= 0.9;
        mark();
      },
      { threshold: 0.9 }
    ).observe(document.querySelector(".foot"));
    // The intro has no link of its own; watching it clears the highlight at the top.
    ["top"].concat(Object.keys(links)).forEach(function (id) {
      spy.observe(document.getElementById(id));
    });

    // Diagram traffic plays when the diagram comes into view.
    var live = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle("is-live", entry.isIntersecting);
      });
    });
    all("[data-live]").forEach(function (el) {
      live.observe(el);
    });
  }

  /* Copy e-mail ------------------------------------------------------------ */
  var MESSAGES = {
    pl: { ok: "Skopiowano", fail: "Nie skopiowano. Adres jest zaznaczony." },
    en: { ok: "Copied", fail: "Couldn’t copy. The address is selected." },
  };
  var copyBtn = document.querySelector("[data-copy]");
  var status = document.getElementById("copy-status");

  if (copyBtn && navigator.clipboard && navigator.clipboard.writeText) {
    var original = copyBtn.innerHTML;
    var timer;
    copyBtn.hidden = false;

    var report = function (ok) {
      var text = MESSAGES[root.lang === "en" ? "en" : "pl"][ok ? "ok" : "fail"];
      copyBtn.textContent = text;
      status.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(function () {
        copyBtn.innerHTML = original;
        status.textContent = "";
      }, 2500);
    };

    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(copyBtn.getAttribute("data-copy")).then(
        function () {
          report(true);
        },
        function () {
          var range = document.createRange();
          range.selectNodeContents(copyBtn.parentNode.querySelector("a"));
          var selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          report(false);
        }
      );
    });
  }
})();
