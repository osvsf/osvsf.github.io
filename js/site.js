/* Site behaviour: header offset, current-section highlight, email, era portraits, research list. */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var navLinks = [];
  var sections = [];

  function readMenu() {
    navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
    sections = navLinks
      .map(function (a) { return document.querySelector(a.getAttribute("href")); })
      .filter(Boolean);
  }

  /* Keep the scroll offset equal to the real header height (it is taller on phones). */
  function updateHeaderHeight() {
    if (header) {
      document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
    }
  }

  /* Underline the menu item of the section being read. */
  function updateCurrentSection() {
    /* A section is current once its top reaches the area just under the header. */
    var offset = (header ? header.offsetHeight : 0) + 40;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= offset) {
        current = section;
      }
    });
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) {
      current = sections[sections.length - 1];
    }
    navLinks.forEach(function (a) {
      if (current && a.getAttribute("href") === "#" + current.id) {
        a.setAttribute("aria-current", "true");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () {
        updateCurrentSection();
        ticking = false;
      });
    }
  }

  /* Email: stored as base64 of the reversed address, rebuilt here so the
     address never appears whole in the page source. */
  function revealEmail() {
    document.querySelectorAll(".email[data-e]").forEach(function (el) {
      try {
        var address = window.atob(el.getAttribute("data-e")).split("").reverse().join("");
        var link = document.createElement("a");
        link.href = "mailto:" + address;
        link.textContent = address;
        el.textContent = "";
        el.appendChild(link);
      } catch (e) {
        /* leave the fallback text in place */
      }
    });
  }

  /* Era portraits: pointing at (or focusing) an institution in the bio shows
     img/eras/<data-era>.jpg, or the main portrait for data-era="main". Touch
     screens have no hover, so tapping the portrait steps through the eras. An
     era joins in only once its photo loads. */
  function setUpEraPortraits() {
    var frame = document.querySelector(".portrait-frame");
    var portrait = frame && frame.querySelector(".portrait");
    if (!portrait) return;

    var eras = [];      /* those with their own photo, in the order of the bio */
    var mainEras = [];  /* those that use the main portrait */
    var picked = null;  /* chosen by tapping; stays until changed */
    var pointed = null; /* under the mouse or focused; temporary */
    var nextButton = null;

    function update() {
      var shown = pointed || picked;
      eras.forEach(function (era) {
        era.image.classList.toggle("is-shown", era === shown);
      });
      eras.concat(mainEras).forEach(function (era) {
        era.trigger.classList.toggle("is-active", era === shown);
      });
    }

    function pick(era) {
      picked = era;
      pointed = null;
      update();
    }

    function addNextButton() {
      nextButton = el("button", "portrait-next");
      nextButton.type = "button";
      nextButton.setAttribute("aria-label", "Show a portrait from another era");
      nextButton.addEventListener("click", function () {
        pick(eras[eras.indexOf(picked) + 1] || null); /* after the last, the main portrait */
      });
      frame.appendChild(nextButton);
    }

    function addEra(era) {
      eras.push(era);
      eras.sort(function (a, b) { return a.order - b.order; });
      if (!nextButton) addNextButton();
      frame.insertBefore(era.image, nextButton);
      listen(era);
    }

    function listen(era) {
      var trigger = era.trigger;
      function point() { pointed = era; update(); }
      function unpoint() {
        if (pointed === era) { pointed = null; update(); }
      }
      trigger.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "touch") point();
      });
      trigger.addEventListener("pointerleave", unpoint);
      trigger.addEventListener("focus", function () {
        if (trigger.matches(":focus-visible")) point();
      });
      trigger.addEventListener("blur", unpoint);
      if (trigger.tagName !== "A") {
        trigger.addEventListener("click", function () { pick(picked === era ? null : era); });
      }
      if (trigger.matches(":hover") && window.matchMedia("(hover: hover)").matches) point();
    }

    document.querySelectorAll("[data-era]").forEach(function (trigger, order) {
      if (trigger.getAttribute("data-era") === "main") {
        var main = { trigger: trigger };
        mainEras.push(main);
        listen(main);
        return;
      }
      var image = el("img", "portrait portrait-era");
      image.alt = portrait.alt + ", " + trigger.textContent + " era";
      image.addEventListener("load", function () {
        addEra({ trigger: trigger, image: image, order: order });
      });
      image.src = "img/eras/" + trigger.getAttribute("data-era") + ".jpg";
    });
  }

  /* ---------------- Research list from data/papers.json ---------------- */

  var GROUPS = [
    { key: "working", title: "Working Papers" },
    { key: "progress", title: "Work in Progress" },
    { key: "published", title: "Publications" }
  ];

  function safeUrl(url) {
    if (typeof url !== "string" || !url) return null;
    var trimmed = url.trim();
    if (/^(https?:)?\/\//i.test(trimmed) || /^[\w.\/-][^:]*$/.test(trimmed)) {
      return trimmed;
    }
    return null; /* refuse javascript: and other schemes */
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function linkOrText(text, url) {
    var href = safeUrl(url);
    if (!href) return document.createTextNode(text);
    var a = el("a", null, text);
    a.href = href;
    return a;
  }

  function renderPaper(p) {
    var article = el("article", "paper");

    var title = el("p", "paper-title");
    title.appendChild(linkOrText(p.title || "Untitled", p.url));
    article.appendChild(title);

    var meta = el("p", "paper-meta");
    var parts = 0;
    if (Array.isArray(p.coauthors) && p.coauthors.length) {
      meta.appendChild(document.createTextNode("with "));
      p.coauthors.forEach(function (c, i) {
        if (i > 0) {
          meta.appendChild(document.createTextNode(i === p.coauthors.length - 1 ? " and " : ", "));
        }
        meta.appendChild(linkOrText(c.name || "", c.url));
      });
      parts++;
    }
    [p.venue, p.year].forEach(function (v) {
      if (v) {
        if (parts) meta.appendChild(document.createTextNode(" · "));
        meta.appendChild(document.createTextNode(String(v)));
        parts++;
      }
    });
    if (p.status) {
      if (parts) meta.appendChild(document.createTextNode(" · "));
      meta.appendChild(el("span", "status", p.status));
      parts++;
    }
    if (parts) article.appendChild(meta);

    if (Array.isArray(p.links) && p.links.length) {
      var links = el("p", "paper-links");
      p.links.forEach(function (l) {
        var href = safeUrl(l.url);
        if (href) {
          var a = el("a", null, l.label || "Link");
          a.href = href;
          links.appendChild(a);
        }
      });
      if (links.childNodes.length) article.appendChild(links);
    }

    if (p.abstract) {
      var details = el("details");
      details.appendChild(el("summary", null, "Abstract"));
      details.appendChild(el("p", null, p.abstract));
      article.appendChild(details);
    }

    if (p.media && safeUrl(p.media.src)) {
      var figure = el("figure");
      var src = safeUrl(p.media.src);
      var media;
      if (p.media.type === "video") {
        media = document.createElement("video");
        media.src = src;
        media.controls = true;
        media.muted = true;
        media.loop = true;
        media.playsInline = true;
        media.preload = "metadata";
      } else {
        media = document.createElement("img");
        media.src = src;
        media.alt = p.media.alt || p.media.caption || "";
        media.loading = "lazy";
      }
      figure.appendChild(media);
      if (p.media.caption) figure.appendChild(el("figcaption", null, p.media.caption));
      article.appendChild(figure);
    }

    return article;
  }

  /* Add the Research section and its menu link, both just before Contact. */
  function addResearchSection(content) {
    var contact = document.getElementById("contact");
    var contactLink = document.querySelector('.site-nav a[href="#contact"]');
    if (!contact || !contactLink) return;

    var section = el("section");
    section.id = "research";
    section.setAttribute("aria-labelledby", "research-title");
    var heading = el("h2", null, "Research");
    heading.id = "research-title";
    section.appendChild(heading);
    section.appendChild(content);
    contact.parentNode.insertBefore(section, contact);

    var item = el("li");
    var link = el("a", null, "Research");
    link.href = "#research";
    item.appendChild(link);
    var contactItem = contactLink.parentNode;
    contactItem.parentNode.insertBefore(item, contactItem);

    readMenu();
    updateHeaderHeight();
    updateCurrentSection();

    /* The browser looked for #research before the section existed. */
    if (window.location.hash === "#research") section.scrollIntoView();
  }

  function loadPapers() {
    if (!window.fetch) return;
    fetch("data/papers.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var papers = data && Array.isArray(data.papers) ? data.papers : [];
        if (!papers.length) return; /* no papers, no Research section */
        var frag = document.createDocumentFragment();
        GROUPS.forEach(function (g) {
          var items = papers.filter(function (p) { return (p.group || "working") === g.key; });
          if (!items.length) return;
          frag.appendChild(el("h3", null, g.title));
          items.forEach(function (p) { frag.appendChild(renderPaper(p)); });
        });
        if (frag.childNodes.length) addResearchSection(frag);
      })
      .catch(function () { /* list unavailable: leave the section out */ });
  }

  readMenu();
  updateHeaderHeight();
  updateCurrentSection();
  revealEmail();
  loadPapers();
  /* After the page itself, so the extra photos never slow it down. */
  if (document.readyState === "complete") {
    setUpEraPortraits();
  } else {
    window.addEventListener("load", setUpEraPortraits);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    updateHeaderHeight();
    updateCurrentSection();
  });
})();
