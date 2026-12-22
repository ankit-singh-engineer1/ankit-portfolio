/* ==========================================================================
   home.js
   The home page: the list of projects, the type filter, the structured data
   and the "Support the work" card (which only appears when site.js has pay
   options).
   ========================================================================== */
(() => {
  "use strict";

  const P = window.Portfolio;
  if (!P) return;
  const { $, h, PROJECTS, safeUrl, slug, plural, formatFact, kindInfo } = P;

  /* -------------------------------------------------------------- projects */

  function projectRow(project) {
    const id = P.projectId(project);
    const kind = kindInfo(project.kind);

    const badges = (project.stores || []).map((entry, i) => P.storeBadge(project, entry, i === 0)).filter(Boolean);
    const links = (project.links || []).map((link) => P.externalLink(project, link)).filter(Boolean);
    const details = h("a", {
      class: "textlink",
      href: P.projectHref(project),
      "aria-label": `${project.name}: details`,
      text: "Details",
    });

    const facts = P.factsOf(project);
    if (!facts.some(([label]) => label.toLowerCase() === "type")) {
      facts.unshift(["Type", kind.one]);
    }

    const where = P.whereLine(project);
    const main = h(
      "div",
      { class: "project__main" },
      h(
        "div",
        { class: "project__id" },
        P.projectTile(project),
        h(
          "div",
          null,
          h("h3", { class: "project__name", id: `${id}-title` }, h("a", { href: P.projectHref(project), text: project.name })),
          where && h("p", { class: "project__where" }, where)
        )
      ),
      project.summary && h("p", { class: "project__summary", text: project.summary }),
      (project.points || []).length > 0 &&
        h("ul", { class: "project__points" }, project.points.map((point) => h("li", { text: point }))),
      h("div", { class: "actions" }, badges, details, links)
    );

    const factList = h(
      "dl",
      { class: "project__facts" },
      facts.map(([label, value]) => [h("dt", { text: label }), h("dd", { text: formatFact(value) })])
    );

    const shots = (project.screenshots || [])
      .map((shot) => (typeof shot === "string" ? { src: shot } : shot))
      .filter((shot) => shot && shot.src);
    const strip = shots.length
      ? h(
          "div",
          { class: "project__shots", role: "group", tabindex: "0", "aria-label": `${project.name} screenshots` },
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

    return h("article", { class: "project", id, "aria-labelledby": `${id}-title` }, main, factList, strip);
  }

  let activeKind = "all";

  function renderList() {
    const items = PROJECTS.filter((p) => activeKind === "all" || p.kind === activeKind);
    $("#projects").replaceChildren(...items.map(projectRow));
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
    box.replaceChildren(make("all", "All"), ...kinds.map((kind) => make(kind, kindInfo(kind).many)));
    box.hidden = false;
  }

  function renderMeta() {
    const listings = PROJECTS.reduce((total, p) => total + (p.stores || []).filter((s) => safeUrl(s.url)).length, 0);
    const parts = [plural(PROJECTS.length, "project", "projects")];
    if (listings) parts.push(plural(listings, "store listing", "store listings"));
    const meta = $("#work-meta");
    if (meta) meta.textContent = parts.join(", ");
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
    P.addJsonLd({ "@context": "https://schema.org", "@graph": [person, ...apps].filter(Boolean) });
  }

  /* ----------------------------------------------------------- other parts */

  /* The "Support the work" card sits right under the list of projects. */
  function renderSupport() {
    const band = P.supportBand();
    const work = $("#work");
    if (band && work) work.after(band);
  }

  /* ------------------------------------------------------------------ boot */

  renderMeta();
  renderFilters();
  renderList();
  renderSupport();
  addStructuredData();

  /* Rows are drawn after load, so jump to a deep link such as #my-app ourselves. */
  if (location.hash.length > 1) {
    let wanted = "";
    try {
      wanted = decodeURIComponent(location.hash.slice(1));
    } catch (_) {
      wanted = "";
    }
    const target = wanted && document.getElementById(wanted);
    if (target) target.scrollIntoView();
  }
})();
