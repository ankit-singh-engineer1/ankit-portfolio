/* ==========================================================================
   app.js
   Renders the project list from projects.js and runs the theme wall.
   Plain JavaScript, no dependencies, no build step.
   ========================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const PROJECTS = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];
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

  /* Where a project can be installed. Add a line to support another store. */
  const STORES = {
    chrome: { lead: "Install from", name: "Chrome Web Store", inline: "the Chrome Web Store" },
    edge: { lead: "Get it from", name: "Microsoft Edge Add-ons", inline: "Microsoft Edge Add-ons" },
    firefox: { lead: "Get it from", name: "Firefox Add-ons", inline: "Firefox Add-ons" },
    play: { lead: "Get it on", name: "Google Play", inline: "Google Play" },
    appstore: { lead: "Download on the", name: "App Store", inline: "the App Store" },
    web: { lead: "Launch", name: "Web app", inline: "the web" },
    github: { lead: "View on", name: "GitHub", inline: "GitHub" },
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

  function glyph(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "glyph");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = GLYPHS[name] || GLYPHS.app;
    return svg;
  }

  function safeUrl(value) {
    try {
      const url = new URL(value, location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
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

  /* -------------------------------------------------------------- projects */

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

  function projectTile(project) {
    if (!project.icon) return h("div", { class: "tile" }, glyph(project.glyph));
    const img = h("img", {
      src: project.icon,
      alt: "",
      width: 72,
      height: 72,
      decoding: "async",
    });
    const tile = h("div", { class: "tile tile--img" }, img);
    img.addEventListener("error", () => {
      tile.className = "tile";
      tile.replaceChildren(glyph(project.glyph));
    });
    return tile;
  }

  function projectRow(project) {
    const id = slug(project.id || project.name);
    const kind = kindInfo(project.kind);

    const badges = (project.stores || [])
      .map((entry, i) => storeBadge(project, entry, i === 0))
      .filter(Boolean);
    const links = (project.links || [])
      .map((link) => {
        const url = safeUrl(link.url);
        if (!url || !link.label) return null;
        return h("a", {
          class: "textlink",
          href: url,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": `${project.name}: ${link.label} (opens in a new tab)`,
          text: link.label,
        });
      })
      .filter(Boolean);

    const facts = (project.facts || []).slice();
    if (!facts.some(([label]) => String(label).toLowerCase() === "type")) {
      facts.unshift(["Type", kind.one]);
    }

    const where = whereLine(project);
    const main = h(
      "div",
      { class: "project__main" },
      h(
        "div",
        { class: "project__id" },
        projectTile(project),
        h(
          "div",
          null,
          h(
            "h3",
            { class: "project__name", id: `${id}-title` },
            h("a", { href: `#${id}`, text: project.name })
          ),
          where && h("p", { class: "project__where" }, where)
        )
      ),
      project.summary && h("p", { class: "project__summary", text: project.summary }),
      (project.points || []).length > 0 &&
        h(
          "ul",
          { class: "project__points" },
          project.points.map((point) => h("li", { text: point }))
        ),
      (badges.length || links.length) > 0 && h("div", { class: "actions" }, badges, links)
    );

    const factList = h(
      "dl",
      { class: "project__facts" },
      facts.map(([label, value]) => [
        h("dt", { text: label }),
        h("dd", { text: formatFact(value) }),
      ])
    );

    const shots = (project.screenshots || [])
      .map((shot) => (typeof shot === "string" ? { src: shot } : shot))
      .filter((shot) => shot && shot.src);
    const strip = shots.length
      ? h(
          "div",
          {
            class: "project__shots",
            role: "group",
            tabindex: "0",
            "aria-label": `${project.name} screenshots`,
          },
          shots.map((shot) => {
            const img = h("img", {
              src: shot.src,
              alt: shot.alt || `${project.name} screenshot`,
              loading: "lazy",
              decoding: "async",
            });
            img.addEventListener("error", () => img.remove());
            return img;
          })
        )
      : null;

    return h(
      "article",
      { class: "project", id, "aria-labelledby": `${id}-title` },
      main,
      factList,
      strip
    );
  }

  let activeKind = "all";

  function renderList() {
    const list = $("#projects");
    const items = PROJECTS.filter((p) => activeKind === "all" || p.kind === activeKind);
    list.replaceChildren(...items.map(projectRow));
    document.querySelectorAll(".chipbtn").forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.kind === activeKind ? "true" : "false");
    });
  }

  function renderFilters() {
    const box = $("#filters");
    const kinds = [...new Set(PROJECTS.map((p) => p.kind).filter(Boolean))];
    if (kinds.length < 2) {
      box.hidden = true;
      return;
    }
    const make = (kind, label) => {
      const button = h("button", {
        type: "button",
        class: "chipbtn",
        "data-kind": kind,
        "aria-pressed": "false",
        text: label,
      });
      button.addEventListener("click", () => {
        activeKind = kind;
        renderList();
      });
      return button;
    };
    box.replaceChildren(
      make("all", "All"),
      ...kinds.map((kind) => make(kind, kindInfo(kind).many))
    );
    box.hidden = false;
  }

  function renderMeta() {
    const listings = PROJECTS.reduce(
      (total, p) => total + (p.stores || []).filter((s) => safeUrl(s.url)).length,
      0
    );
    const parts = [plural(PROJECTS.length, "project", "projects")];
    if (listings) parts.push(plural(listings, "store listing", "store listings"));
    const meta = $("#work-meta");
    if (meta) meta.textContent = parts.join(", ");
  }

  function renderLegal() {
    const box = $("#legal");
    if (!box) return;
    const seen = new Set();
    for (const project of PROJECTS) {
      if (!project.legal || seen.has(project.legal)) continue;
      seen.add(project.legal);
      box.append(h("p", { text: project.legal }));
    }
  }

  function addStructuredData() {
    const author = (($('meta[name="author"]') || {}).content || "").trim();
    const person = author ? { "@type": "Person", name: author } : undefined;
    const apps = PROJECTS.filter((p) => (p.stores || []).some((s) => safeUrl(s.url))).map((p) => ({
      "@type": "SoftwareApplication",
      name: p.name,
      description: p.summary,
      applicationCategory: kindInfo(p.kind).schema,
      url: safeUrl(p.stores.find((s) => safeUrl(s.url)).url),
      author: person,
    }));
    const data = { "@context": "https://schema.org", "@graph": [person, ...apps].filter(Boolean) };
    const script = h("script", { type: "application/ld+json" });
    script.textContent = JSON.stringify(data);
    document.head.append(script);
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

  function sync() {
    const id = currentId();
    const theme = byId.get(id);
    document.querySelectorAll(".pick").forEach((button) => {
      const on = button.dataset.id === id;
      button.setAttribute("aria-checked", on ? "true" : "false");
      button.tabIndex = on ? 0 : -1;
    });
    const label = $("#theme-name");
    if (label && theme) label.textContent = theme.name;
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
  }

  function setTheme(id, origin) {
    const theme = byId.get(id);
    if (!theme || id === currentId()) return;

    const apply = () => {
      root.setAttribute("data-theme", id);
      remember(id);
      sync();
      const live = $("#theme-live");
      if (live) live.textContent = `${theme.name} theme applied`;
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

  function buildWall() {
    const wall = $("#wall");
    if (!wall) return;

    wall.replaceChildren(
      ...THEMES.map((theme) => {
        const button = h(
          "button",
          {
            type: "button",
            class: "pick",
            role: "radio",
            "data-id": theme.id,
            "aria-checked": "false",
            "aria-label": `${theme.name}, ${theme.mode} theme`,
            tabindex: "-1",
          },
          h(
            "span",
            { class: "swatch", "data-theme": theme.id },
            h("span", { class: "swatch__bar" }, h("i"), h("i"), h("i")),
            h(
              "span",
              { class: "swatch__body" },
              h(
                "span",
                { class: "swatch__lines" },
                h("span", { class: "swatch__name", text: theme.name }),
                h("b")
              ),
              h("span", { class: "swatch__pill" })
            )
          )
        );
        button.addEventListener("click", () => setTheme(theme.id, centerOf(button)));
        return button;
      })
    );

    /* Radio-group keyboard behavior: arrows move and select, Home and End jump. */
    wall.addEventListener("keydown", (event) => {
      const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      const from = THEMES.findIndex((t) => t.id === (document.activeElement.dataset || {}).id);
      if (from < 0) return;
      let to = from;
      if (event.key in moves) to = (from + moves[event.key] + THEMES.length) % THEMES.length;
      else if (event.key === "Home") to = 0;
      else if (event.key === "End") to = THEMES.length - 1;
      else return;
      event.preventDefault();
      const target = wall.querySelector(`[data-id="${THEMES[to].id}"]`);
      setTheme(THEMES[to].id, centerOf(target));
      target.tabIndex = 0;
      target.focus();
    });
  }

  function startThemes() {
    if (!currentId()) {
      root.setAttribute("data-theme", prefersDark.matches ? DEFAULT_THEME.dark : DEFAULT_THEME.light);
    }
    buildWall();
    sync();

    /* The same shortcuts the Theme Studio extensions use. */
    window.addEventListener("keydown", (event) => {
      if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey) return;
      if (event.code !== "Period" && event.code !== "Comma") return;
      event.preventDefault();
      step(event.code === "Period" ? 1 : -1);
    });
  }

  /* ------------------------------------------------------------------ boot */

  startThemes();
  renderMeta();
  renderFilters();
  renderList();
  renderLegal();
  addStructuredData();

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* Rows are drawn after load, so jump to a deep link such as #my-app ourselves. */
  if (location.hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
})();
