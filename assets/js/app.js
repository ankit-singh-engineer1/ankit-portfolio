/* ==========================================================================
   app.js
   Shared by every page: helpers, the theme picker, the footer text, and the
   code that turns site.js into pay options. Each page then loads its own
   script (home.js, project.js, support.js or themes.js).
   Plain JavaScript, no dependencies, no build step.
   ========================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const str = (value, max = 240) =>
    typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max) : "";

  const SITE = isObject(window.SITE) ? window.SITE : {};
  const PROJECTS = (Array.isArray(window.PROJECTS) ? window.PROJECTS : []).filter(isObject);
  const BASE = document.body.getAttribute("data-root") || "";
  const PAGE = document.body.getAttribute("data-page") || "home";
  const OWNER = str(SITE.name, 80) || "Ankit Singh";
  const $ = (selector, scope = document) => scope.querySelector(selector);

  /* ------------------------------------------------------------------ data */

  /* Ids must match the blocks in assets/css/themes.css. Order is wall order. */
  const THEMES = [
    { id: "midnight", name: "Midnight", mode: "dark" },
    { id: "deep-space", name: "Deep Space", mode: "dark" },
    { id: "aurora", name: "Aurora", mode: "dark" },
    { id: "synthwave", name: "Synthwave", mode: "dark" },
    { id: "sunset-drive", name: "Sunset Drive", mode: "dark" },
    { id: "cyberpunk", name: "Cyberpunk", mode: "dark" },
    { id: "neo-noir", name: "Neo Noir", mode: "dark" },
    { id: "matrix", name: "Matrix", mode: "dark" },
    { id: "snow", name: "Snow", mode: "light" },
    { id: "paper", name: "Paper", mode: "light" },
    { id: "mint-breeze", name: "Mint Breeze", mode: "light" },
    { id: "sakura", name: "Sakura", mode: "light" },
    { id: "lavender-mist", name: "Lavender Mist", mode: "light" },
    { id: "citrus", name: "Citrus", mode: "light" },
    { id: "glacier", name: "Glacier", mode: "light" },
    { id: "graphite", name: "Graphite", mode: "light" },
  ];
  const DEFAULT_THEME = { dark: "midnight", light: "snow" };
  const STORAGE_KEY = "theme";

  /* Where a project can be installed. Add a line to support another store.
     tm is the trademark line the footer prints for stores that are in use. */
  const STORES = {
    chrome: {
      lead: "Install from",
      name: "Chrome Web Store",
      inline: "the Chrome Web Store",
      tm: "Chrome Web Store is a trademark of Google LLC.",
    },
    edge: {
      lead: "Get it from",
      name: "Microsoft Edge Add-ons",
      inline: "Microsoft Edge Add-ons",
      tm: "Microsoft Edge is a trademark of Microsoft Corporation.",
    },
    firefox: {
      lead: "Get it from",
      name: "Firefox Add-ons",
      inline: "Firefox Add-ons",
      tm: "Firefox is a trademark of the Mozilla Foundation in the U.S. and other countries.",
    },
    play: {
      lead: "Get it on",
      name: "Google Play",
      inline: "Google Play",
      tm: "Google Play is a trademark of Google LLC.",
    },
    appstore: {
      lead: "Download on the",
      name: "App Store",
      inline: "the App Store",
      tm: "App Store is a service mark of Apple Inc.",
    },
    web: { lead: "Launch", name: "Web app", inline: "the web" },
    github: {
      lead: "View on",
      name: "GitHub",
      inline: "GitHub",
      tm: "GitHub is a trademark of GitHub, Inc.",
    },
  };

  const KINDS = {
    extension: { one: "Browser extension", many: "Browser extensions", schema: "BrowserApplication" },
    android: { one: "Android app", many: "Android apps", schema: "MobileApplication" },
    ios: { one: "iOS app", many: "iOS apps", schema: "MobileApplication" },
    web: { one: "Web app", many: "Web apps", schema: "WebApplication" },
    desktop: { one: "Desktop app", many: "Desktop apps", schema: "DesktopApplication" },
    cli: { one: "Command-line tool", many: "Command-line tools", schema: "DeveloperApplication" },
  };

  /* Placeholder artwork. Each glyph re-colors itself with the active theme. */
  const GLYPHS = {
    themes:
      '<rect class="fa" x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect class="fi" x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    chat: '<path d="M6 4.5h12A2.5 2.5 0 0 1 20.5 7v8a2.5 2.5 0 0 1-2.5 2.5h-6.2L7.5 21v-3.5H6A2.5 2.5 0 0 1 3.5 15V7A2.5 2.5 0 0 1 6 4.5z"/><circle cx="12" cy="11" r="3.1"/><path class="fa" d="M12 7.9a3.1 3.1 0 0 0 0 6.2z"/>',
    tasks:
      '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="m7.5 9.2 1.5 1.5 2.7-3"/><path d="M14 9.5h3.5"/><circle class="fa" cx="9" cy="15.2" r="1.3"/><path d="M14 15.2h3.5"/>',
    app: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle class="fa" cx="12" cy="12" r="2.8"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.6"/><path d="M10.5 17.8h3"/>',
    camera:
      '<path d="M4 8.6A1.6 1.6 0 0 1 5.6 7H8l1.2-2h5.6L16 7h2.4A1.6 1.6 0 0 1 20 8.6v8.8a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.4z"/><circle cx="12" cy="12.9" r="3.2"/>',
    plane: '<path d="M20.5 4 3.5 11l6.4 2.6L12.5 20z"/><path d="M9.9 13.6 20.5 4"/>',
    wallet:
      '<rect x="3.5" y="6.5" width="17" height="12" rx="2.8"/><path d="M3.5 10.5h17"/><circle class="fa" cx="16.6" cy="14.6" r="1.2"/>',
    globe:
      '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5C9.6 18 8.5 15.2 8.5 12S9.6 6 12 3.5z"/>',
    code: '<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>',
  };

  /* --------------------------------------------------------------- helpers */

  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === "text") el.textContent = value;
      else el.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat(Infinity)) {
      if (child == null || child === false) continue;
      el.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
    return el;
  }

  function svg(tag, props, ...children) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value != null && value !== false) el.setAttribute(key, value);
    }
    for (const child of children.flat(Infinity)) if (child) el.append(child);
    return el;
  }

  function glyph(name) {
    const el = svg("svg", {
      viewBox: "0 0 24 24",
      class: "glyph",
      "aria-hidden": "true",
      focusable: "false",
    });
    el.innerHTML = GLYPHS[name] || GLYPHS.app;
    return el;
  }

  /* Links to stores and docs may be http or https, and may be relative. */
  function safeUrl(value) {
    try {
      const url = new URL(value, location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (_) {
      return null;
    }
  }

  /* Anything people pay through must be a complete https:// address. */
  function absoluteHttps(value) {
    if (typeof value !== "string" || !/^https:\/\//i.test(value.trim())) return null;
    try {
      return new URL(value.trim()).href;
    } catch (_) {
      return null;
    }
  }

  const slug = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  function formatFact(value) {
    const match = DATE_RE.exec(String(value));
    if (!match) return String(value);
    const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  }

  function kindInfo(kind) {
    if (KINDS[kind]) return KINDS[kind];
    const label = kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : "Project";
    return { one: label, many: label, schema: undefined };
  }

  function money(amount, currency) {
    const code = str(currency, 8).toUpperCase() || "INR";
    try {
      return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
        style: "currency",
        currency: code,
        maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      }).format(amount);
    } catch (_) {
      return `${code} ${amount}`;
    }
  }

  function addJsonLd(data) {
    const script = h("script", { type: "application/ld+json" });
    script.textContent = JSON.stringify(data);
    document.head.append(script);
    return script;
  }

  /* -------------------------------------------------------------- projects */

  const projectId = (project) => slug(project.id || project.name);
  const projectHref = (project) => `${BASE}projects/#${projectId(project)}`;

  /* The [label, value] pairs of a project's facts, with anything malformed dropped. */
  function factsOf(project) {
    return (Array.isArray(project.facts) ? project.facts : [])
      .filter((pair) => Array.isArray(pair) && pair.length > 1 && str(pair[0], 40) && str(String(pair[1]), 200))
      .map((pair) => [str(pair[0], 40), str(String(pair[1]), 200)]);
  }

  function privacyUrl(project) {
    const link = (project.links || []).find((l) => l && /privacy/i.test(str(l.label)) && safeUrl(l.url));
    return link ? safeUrl(link.url) : null;
  }

  /* The page where people report a problem with a project (optional). */
  function issuesUrl(project) {
    return absoluteHttps(project.issues);
  }

  /* ---------------------------------------------------------------- videos */

  const YT_ID = /^[A-Za-z0-9_-]{11}$/;

  /* Pulls the 11-character id out of a YouTube link (watch, youtu.be, shorts,
     live or embed) or out of a bare id. Only that id is ever used to build an
     address, so nothing else from the link can reach the page. */
  function youtubeId(input) {
    const text = str(input, 300);
    if (!text) return { id: null };
    if (YT_ID.test(text)) return { id: text, short: false };
    let url;
    try {
      url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    } catch (_) {
      return { id: null };
    }
    const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");
    const parts = url.pathname.split("/").filter(Boolean);
    let id = "";
    let short = false;
    if (host === "youtu.be") {
      id = parts[0] || "";
    } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (parts[0] === "watch") {
        id = url.searchParams.get("v") || "";
      } else if (["embed", "shorts", "live", "v"].includes(parts[0])) {
        id = parts[1] || "";
        short = parts[0] === "shorts";
      }
    }
    return YT_ID.test(id) ? { id, short } : { id: null };
  }

  /* The videos listed for a project: one link, one { url, title } object, or a
     list of either. A link that is not a YouTube video is skipped, with a note
     in the browser console. */
  function videosOf(project) {
    const raw = project.video !== undefined ? project.video : project.videos;
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const seen = new Set();
    return list
      .map((item, index) => {
        const found = youtubeId(isObject(item) ? item.url || item.id : item);
        if (!found.id) {
          console.warn(`projects.js: "${project.name}" video[${index}] is not a YouTube link, so it was skipped.`);
          return null;
        }
        if (seen.has(found.id)) return null;
        seen.add(found.id);
        return {
          id: found.id,
          title: (isObject(item) && str(item.title, 100)) || "",
          vertical: isObject(item) && typeof item.vertical === "boolean" ? item.vertical : found.short,
          watch: `https://www.youtube.com/${found.short ? "shorts/" : "watch?v="}${found.id}`,
          embed: `https://www.youtube-nocookie.com/embed/${found.id}?autoplay=1&rel=0&playsinline=1`,
        };
      })
      .filter(Boolean)
      .slice(0, 6);
  }

  function storeBadge(project, entry, primary) {
    const url = safeUrl(entry.url);
    if (!url) return null;
    const info = STORES[entry.store] || {};
    const lead = entry.lead || info.lead || "Open";
    const name = entry.name || info.name || "the project";
    return h(
      "a",
      {
        class: "badge" + (primary ? " badge--primary" : ""),
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `${project.name}: ${lead} ${name} (opens in a new tab)`,
      },
      h("small", { text: lead }),
      " ",
      h("strong", { text: name })
    );
  }

  function externalLink(project, link) {
    const url = safeUrl(link && link.url);
    if (!url || !link.label) return null;
    return h("a", {
      class: "textlink",
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": `${project.name}: ${link.label} (opens in a new tab)`,
      text: link.label,
    });
  }

  function whereLine(project) {
    const status = project.status || "live";
    if (status === "soon") return "Coming soon";
    const places = [
      ...new Set(
        (project.stores || [])
          .filter((s) => safeUrl(s.url))
          .map((s) => (STORES[s.store] && STORES[s.store].inline) || s.name)
          .filter(Boolean)
      ),
    ];
    if (!places.length) return status === "beta" ? "In beta" : "";
    /* A hyphenated word stays whole, so "Add-ons" never splits across two lines. */
    const keepTogether = (text) =>
      String(text)
        .split(/(\S*-\S*)/)
        .map((part, i) => (i % 2 ? h("span", { class: "keep", text: part }) : part))
        .filter(Boolean);
    const last = places.length - 1;
    return [
      status === "beta" ? "In beta on " : "Live on ",
      places.map((place, i) => [i === 0 ? "" : i === last ? " and " : ", ", keepTogether(place)]),
    ];
  }

  function projectTile(project, large) {
    const size = large ? 88 : 72;
    const cls = "tile" + (large ? " tile--lg" : "");
    if (!project.icon) return h("div", { class: cls }, glyph(project.glyph));
    const img = h("img", { src: project.icon, alt: "", width: size, height: size, decoding: "async" });
    const tile = h("div", { class: cls + " tile--img" }, img);
    img.addEventListener("error", () => {
      tile.className = cls;
      tile.replaceChildren(glyph(project.glyph));
    });
    return tile;
  }

  /* A project as one linked row: tile, name, and where it is available. */
  function projectRow(project) {
    const where = whereLine(project);
    return h(
      "li",
      null,
      h(
        "a",
        { href: projectHref(project) },
        projectTile(project),
        h(
          "span",
          { class: "more__text" },
          h("span", { class: "more__name", text: project.name }),
          where && h("span", { class: "more__where" }, where)
        ),
        h("span", { class: "more__arrow", "aria-hidden": "true", text: "\u2192" })
      )
    );
  }

  /* ------------------------------------------------------------ pay options */

  /* site.js is read once and checked. Anything that is not safe or complete is
     skipped with a note in the browser console, never drawn half-working. */

  const UPI_RE = /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,31}$/;

  function readMethod(raw, index) {
    const skip = (why) => {
      console.warn(`site.js: support.methods[${index}] was skipped. ${why}`);
      return null;
    };
    if (!isObject(raw)) return skip("Each method must be an object in { } braces.");

    const type = raw.type || (raw.vpa ? "upi" : raw.value ? "copy" : "link");
    const common = {
      type,
      region: str(raw.region, 40),
      currency: str(raw.currency, 8).toUpperCase(),
      note: str(raw.note, 200),
    };

    if (type === "link") {
      const label = str(raw.label, 60);
      const url = absoluteHttps(raw.url);
      if (!label) return skip("A link needs a label.");
      if (!url) return skip("A link needs a url that starts with https://");
      return { ...common, label, url, lead: str(raw.lead, 24) || "Support with" };
    }

    if (type === "upi") {
      const vpa = str(raw.vpa, 80);
      if (!UPI_RE.test(vpa)) return skip('A UPI method needs a vpa such as "yourname@bank".');
      const amounts = [
        ...new Set(
          (Array.isArray(raw.amounts) ? raw.amounts : [])
            .map(Number)
            .filter((n) => Number.isInteger(n) && n > 0 && n <= 100000)
        ),
      ].slice(0, 6);
      return {
        ...common,
        label: str(raw.label, 60) || "UPI",
        vpa,
        payee: str(raw.payee, 60) || OWNER,
        amounts,
        region: common.region || "India",
        currency: common.currency || "INR",
        note: common.note || "Scan the code with any UPI app, or open your UPI app on this phone.",
        lead: str(raw.lead, 24) || "Pay with",
      };
    }

    if (type === "copy") {
      const label = str(raw.label, 60);
      const value = str(raw.value, 200);
      if (!label || !value) return skip("A copy method needs a label and a value.");
      return { ...common, label, value };
    }

    return skip(`The type "${type}" is not known. Use link, upi or copy.`);
  }

  let supportCache = null;

  function support() {
    if (supportCache) return supportCache;
    const raw = isObject(SITE.support) ? SITE.support : {};
    const used = new Set();
    const methods = (Array.isArray(raw.methods) ? raw.methods : [])
      .map((item, index) => {
        const method = readMethod(item, index);
        if (!method) return null;
        let id = slug(isObject(item) ? item.id || method.label : method.label) || `option-${index + 1}`;
        while (used.has(id)) id += "-2";
        used.add(id);
        return { ...method, id };
      })
      .filter(Boolean);
    supportCache = {
      methods,
      headline: str(raw.headline, 80) || "Support the work",
      intro: str(raw.intro, 400),
      note: str(raw.note, 300),
    };
    return supportCache;
  }

  /* upi://pay deep link, as defined by NPCI. Amounts are whole rupees. */
  function upiUri(method, amount) {
    const enc = (value) => encodeURIComponent(value).replace(/%40/g, "@");
    const parts = [`pa=${enc(method.vpa)}`, `pn=${enc(method.payee)}`];
    if (amount) parts.push(`am=${Number(amount).toFixed(2)}`);
    parts.push("cu=INR", "tn=Support");
    return `upi://pay?${parts.join("&")}`;
  }

  /* The call to action shown on the home page and on every project page. */
  function supportBand() {
    const cfg = support();
    if (!cfg.methods.length) return null;

    const buttons = cfg.methods.slice(0, 2).map((method, i) => {
      const primary = i === 0;
      const cls = "badge" + (primary ? " badge--primary" : "");
      if (method.type === "link") {
        return h(
          "a",
          {
            class: cls,
            href: method.url,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": `${method.lead} ${method.label} (opens in a new tab)`,
          },
          h("small", { text: method.lead }),
          " ",
          h("strong", { text: method.label })
        );
      }
      return h(
        "a",
        { class: cls, href: `${BASE}support/#${method.id}` },
        h("small", { text: method.type === "upi" ? method.lead : "Support with" }),
        " ",
        h("strong", { text: method.label })
      );
    });

    return h(
      "section",
      { class: "section wrap support-section", id: "support", "aria-labelledby": "support-title", "data-needs": "support" },
      h(
        "div",
        { class: "band" },
        h(
          "div",
          { class: "band__text" },
          h("h2", { id: "support-title", text: cfg.headline }),
          cfg.intro && h("p", { class: "band__lead", text: cfg.intro })
        ),
        h(
          "div",
          { class: "actions" },
          buttons,
          h("a", { class: "textlink", href: `${BASE}support/`, text: "All ways to support" })
        )
      )
    );
  }

  /* ------------------------------------------------------------- clipboard */

  /* Modern browsers allow the clipboard on https pages. The fallback covers
     older ones, and a blocked clipboard simply reports that it did not work. */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const area = h("textarea", { class: "sr-only", readonly: true, "aria-hidden": "true", tabindex: "-1" });
      area.value = text;
      document.body.append(area);
      area.select();
      area.setSelectionRange(0, text.length);
      let done = false;
      try {
        done = document.execCommand("copy");
      } catch (_) {
        done = false;
      }
      area.remove();
      return done;
    }
  }

  /* ---------------------------------------------------------------- themes */

  const byId = new Map(THEMES.map((theme) => [theme.id, theme]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  const currentId = () => {
    const id = root.getAttribute("data-theme");
    return byId.has(id) ? id : null;
  };

  function remember(id) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (_) {
      /* Storage can be blocked. The theme still works for this visit. */
    }
  }

  function liveRegion() {
    let live = $("#theme-live");
    if (!live) {
      live = h("p", { class: "sr-only", id: "theme-live", "aria-live": "polite" });
      document.body.append(live);
    }
    return live;
  }

  function sync() {
    const id = currentId();
    const theme = byId.get(id);
    document.querySelectorAll(".pick").forEach((button) => {
      const on = button.dataset.id === id;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.tabIndex = on ? 0 : -1;
    });
    /* A group with no selected theme (the other half of the Themes page) still
       needs one tab stop, or the keyboard could not reach it. */
    document.querySelectorAll('[role="radiogroup"]').forEach((group) => {
      const picks = [...group.querySelectorAll(".pick")];
      if (picks.length && !picks.some((pick) => pick.tabIndex === 0)) picks[0].tabIndex = 0;
    });
    if (theme) document.querySelectorAll("#theme-name, .js-theme-name").forEach((el) => (el.textContent = theme.name));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
  }

  function setTheme(id, origin) {
    const theme = byId.get(id);
    if (!theme || id === currentId()) return;

    const apply = () => {
      root.setAttribute("data-theme", id);
      remember(id);
      /* A shared link such as ?theme=sakura must not override a later choice. */
      try {
        const url = new URL(location.href);
        if (url.searchParams.has("theme")) {
          url.searchParams.set("theme", id);
          history.replaceState(history.state, "", url);
        }
      } catch (_) {
        /* The address bar is only a convenience. */
      }
      sync();
      liveRegion().textContent = `${theme.name} theme applied`;
    };

    if (!document.startViewTransition || reduceMotion.matches) {
      apply();
      return;
    }

    const x = origin ? origin.x : window.innerWidth / 2;
    const y = origin ? origin.y : window.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
  }

  function step(direction) {
    const index = Math.max(0, THEMES.findIndex((t) => t.id === currentId()));
    const next = THEMES[(index + direction + THEMES.length) % THEMES.length];
    setTheme(next.id, null);
  }

  function centerOf(element) {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }

  /* One radio group of themes. "wall" draws mini pages, "card" draws larger
     previews with the theme's name (the Themes page), and "dots" draws small
     chips. `list` is the themes in this group, in the order the arrow keys walk. */
  function buildPicker(container, variant, list = THEMES) {
    if (!container) return;

    container.replaceChildren(
      ...list.map((theme) => {
        const face =
          variant === "card"
            ? h(
                "span",
                { class: "tcard", "data-theme": theme.id },
                h(
                  "span",
                  { class: "tcard__shot", "aria-hidden": "true" },
                  h("span", { class: "tcard__bar" }, h("i"), h("i"), h("i")),
                  h(
                    "span",
                    { class: "tcard__page" },
                    h("span", { class: "tcard__h" }),
                    h("span", { class: "tcard__l" }),
                    h("span", { class: "tcard__l tcard__l--s" }),
                    h("span", { class: "tcard__row" }, h("span", { class: "tcard__btn" }), h("span", { class: "tcard__box" }))
                  )
                ),
                h(
                  "span",
                  { class: "tcard__meta" },
                  h("span", { class: "tcard__name", text: theme.name }),
                  h("span", { class: "tcard__mode", text: theme.mode === "dark" ? "Dark" : "Light" })
                ),
                h("span", { class: "tcard__dots", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i")),
                h("span", { class: "tcard__state", "aria-hidden": "true", text: "Active" })
              )
            : variant === "wall"
            ? h(
                "span",
                { class: "swatch", "data-theme": theme.id },
                h("span", { class: "swatch__bar" }, h("i"), h("i"), h("i")),
                h(
                  "span",
                  { class: "swatch__body" },
                  h("span", { class: "swatch__lines" }, h("span", { class: "swatch__name", text: theme.name }), h("b")),
                  h("span", { class: "swatch__pill" })
                )
              )
            : h("span", { class: "dot", "data-theme": theme.id });
        const button = h(
          "button",
          {
            type: "button",
            class: `pick pick--${variant}`,
            role: "radio",
            "data-id": theme.id,
            "aria-checked": "false",
            "aria-label": `${theme.name}, ${theme.mode} theme`,
            tabindex: "-1",
          },
          face
        );
        button.addEventListener("click", () => setTheme(theme.id, centerOf(button)));
        return button;
      })
    );

    /* Radio-group keyboard behavior: arrows move and select, Home and End jump. */
    container.addEventListener("keydown", (event) => {
      const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      const from = list.findIndex((t) => t.id === (document.activeElement.dataset || {}).id);
      if (from < 0) return;
      let to = from;
      if (event.key in moves) to = (from + moves[event.key] + list.length) % list.length;
      else if (event.key === "Home") to = 0;
      else if (event.key === "End") to = list.length - 1;
      else return;
      event.preventDefault();
      const target = container.querySelector(`[data-id="${list[to].id}"]`);
      setTheme(list[to].id, centerOf(target));
      target.tabIndex = 0;
      target.focus();
    });
  }

  function startThemes() {
    if (!currentId()) {
      root.setAttribute("data-theme", prefersDark.matches ? DEFAULT_THEME.dark : DEFAULT_THEME.light);
    }
    /* A link such as themes/?theme=sakura was applied before the first paint.
       Keep it, so the next page the visitor opens looks the same. */
    let asked = "";
    try {
      asked = new URLSearchParams(location.search).get("theme") || "";
    } catch (_) {
      asked = "";
    }
    if (asked && asked === currentId()) remember(asked);

    buildPicker($("#wall"), "wall");
    buildPicker($("#dots"), "dots");
    sync();

    /* The same shortcuts the Theme Studio extensions use. */
    window.addEventListener("keydown", (event) => {
      if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
      if (event.code !== "Period" && event.code !== "Comma") return;
      event.preventDefault();
      step(event.code === "Period" ? 1 : -1);
    });
  }

  /* ---------------------------------------------------------------- footer */

  /* Fills the parts of the footer that come from data: the year, the fine print
     from projects.js and the store trademarks. The footer's own markup is in
     each page. */
  function renderFooter() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    /* The channel from site.js, in the footer's row of links. */
    const links = $("#foot-links");
    const channel = absoluteHttps(SITE.youtube);
    if (links && channel && !links.querySelector("[data-youtube]")) {
      links.prepend(
        h("a", { href: channel, target: "_blank", rel: "noopener noreferrer", "data-youtube": true, text: "YouTube \u2197" }),
        " ",
        h("span", { text: "\u00b7" }),
        " "
      );
    }

    const box = $("#legal");
    if (!box) return;

    const seen = new Set();
    const notes = PROJECTS.map((p) => str(p.legal, 600)).filter((text) => text && !seen.has(text) && seen.add(text));

    const marks = [
      ...new Set(
        PROJECTS.flatMap((p) => (p.stores || []).filter((s) => safeUrl(s.url)).map((s) => (STORES[s.store] || {}).tm))
      ),
    ].filter(Boolean);
    if (marks.length) notes.push(`${marks.join(" ")} Store names are used only to say where each project is available.`);

    box.replaceChildren(...notes.map((text) => h("p", { text })));
  }

  /* ------------------------------------------------------------------ boot */

  window.Portfolio = {
    PAGE,
    BASE,
    OWNER,
    SITE,
    PROJECTS,
    STORES,
    KINDS,
    $,
    h,
    svg,
    glyph,
    str,
    slug,
    plural,
    money,
    isObject,
    safeUrl,
    absoluteHttps,
    formatFact,
    kindInfo,
    addJsonLd,
    projectId,
    projectHref,
    factsOf,
    privacyUrl,
    issuesUrl,
    youtubeId,
    videosOf,
    copyText,
    THEMES,
    setTheme,
    buildPicker,
    sync,
    currentTheme: currentId,
    centerOf,
    storeBadge,
    externalLink,
    whereLine,
    projectTile,
    projectRow,
    support,
    upiUri,
    supportBand,
    liveRegion,
  };

  /* Two projects with the same id would share one page. Say so in the console. */
  const seenIds = new Set();
  PROJECTS.forEach((project) => {
    const id = projectId(project);
    if (!id) console.warn(`projects.js: "${project.name}" has no usable id or name.`);
    else if (seenIds.has(id)) console.warn(`projects.js: the id "${id}" is used twice. Give each project its own id.`);
    seenIds.add(id);
  });

  root.classList.toggle("has-support", support().methods.length > 0);
  renderFooter();
  startThemes();
  liveRegion();
  sync();
})();
