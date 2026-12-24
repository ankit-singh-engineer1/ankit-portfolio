/* ==========================================================================
   themes.js
   The Themes page: every theme the site has, grouped as dark and light, each
   drawn in its own colors. Choosing one changes the whole site and is
   remembered. The list is THEMES in app.js, and the colors are in
   assets/css/themes.css, so a new theme appears here on its own.
   Nothing in this file needs editing.
   ========================================================================== */
(() => {
  "use strict";

  const P = window.Portfolio;
  if (!P) return;
  const { $, h, THEMES, BASE, PROJECTS } = P;

  const view = $("#view");
  const dark = THEMES.filter((theme) => theme.mode === "dark");
  const light = THEMES.filter((theme) => theme.mode !== "dark");

  /* One polite message area for "Link copied". */
  const status = h("p", { class: "sr-only", role: "status" });
  let statusTimer;

  function say(message) {
    status.textContent = "";
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      status.textContent = message;
    }, 50);
  }

  /* The link that opens this page already wearing the chosen theme. */
  function themeLink(id) {
    const url = new URL(`${BASE}themes/`, location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("theme", id);
    return url.href;
  }

  function copyLink() {
    const label = "Copy link to this theme";
    const button = h("button", { type: "button", class: "button button-quiet", text: label });
    let timer;
    button.addEventListener("click", async () => {
      const id = P.currentTheme();
      if (!id) return;
      const done = await P.copyText(themeLink(id));
      clearTimeout(timer);
      button.textContent = done ? "Link copied" : "Copy failed";
      say(done ? "Link to this theme copied" : "Copying was blocked by the browser");
      timer = setTimeout(() => {
        button.textContent = label;
      }, 2400);
    });
    return button;
  }

  function head() {
    return h(
      "div",
      { class: "pagehead wrap" },
      h("p", { class: "crumb" }, h("a", { href: BASE || "./" }, h("span", { "aria-hidden": "true", text: "\u2190 " }), "Home")),
      h("h1", { tabindex: "-1", text: "Themes" }),
      h("p", {
        class: "pagehead__lead",
        text: `${THEMES.length} color themes for this site, ${dark.length} dark and ${light.length} light. Pick one and every page changes with it.`,
      }),
      h(
        "div",
        { class: "themes-bar" },
        h(
          "div",
          { class: "theme-status" },
          h("i"),
          h("span", null, "Active theme: ", h("strong", { class: "js-theme-name" })),
          h("span", { class: "theme-keys" }, h("kbd", { text: "Alt+Shift+." }), " ", h("kbd", { text: "Alt+Shift+," }))
        ),
        copyLink()
      )
    );
  }

  function group(key, title, blurb, list) {
    const picker = h("div", { class: "tgrid", role: "radiogroup", "aria-labelledby": `tm-${key}-title` });
    P.buildPicker(picker, "card", list);
    return h(
      "section",
      { class: "wrap tgroup", "aria-labelledby": `tm-${key}-title` },
      h(
        "div",
        { class: "section__head" },
        h("h2", { id: `tm-${key}-title`, text: title }),
        h("p", { class: "section__meta", text: blurb })
      ),
      picker
    );
  }

  /* The Theme Studio projects, when projects.js lists them. */
  function related() {
    const studio = PROJECTS.filter((entry) => /theme studio/i.test(entry.name || "") && (entry.status || "live") !== "soon");
    if (!studio.length) return null;
    return h(
      "section",
      { class: "section wrap", "aria-labelledby": "tm-more-title" },
      h(
        "div",
        { class: "split" },
        h(
          "div",
          { class: "split__title" },
          h("h2", { id: "tm-more-title", text: "Themes for the tools you use" }),
          h("p", {
            class: "section__meta",
            text: "These palettes were made for this site. The Theme Studio extensions apply the same idea to sites you already use.",
          })
        ),
        h("ul", { class: "more" }, studio.map((entry) => P.projectRow(entry)))
      )
    );
  }

  function render() {
    view.replaceChildren(
      ...[
        head(),
        group("dark", "Dark", `${dark.length} themes for low light.`, dark),
        group("light", "Light", `${light.length} themes for bright rooms.`, light),
        related(),
        status,
      ].filter(Boolean)
    );
    /* The cards were built after app.js first synced, so mark the current one now. */
    P.sync();
  }

  render();
})();
