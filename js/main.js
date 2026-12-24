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
    document.querySelector('link[rel="canonical"]').setAttribute("href", url);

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
    try {
      var here = new URL(location.href);
      if (lang === "en") here.searchParams.set("lang", "en");
      else here.searchParams.delete("lang");
      history.replaceState(null, "", here);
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

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Object.keys(links).forEach(function (id) {
            if (id === entry.target.id) links[id].setAttribute("aria-current", "true");
            else links[id].removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    // The intro has no link of its own; watching it clears the highlight at the top.
    ["top"].concat(Object.keys(links)).forEach(function (id) {
      spy.observe(document.getElementById(id));
    });

    // Diagram traffic moves only while the diagram is visible.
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
    pl: { ok: "Skopiowano", fail: "Zaznaczono adres, skopiuj go ręcznie" },
    en: { ok: "Copied", fail: "Address selected, copy it by hand" },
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
