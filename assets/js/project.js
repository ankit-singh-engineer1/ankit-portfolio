/* ==========================================================================
   project.js
   One page serves every project: projects/#theme-studio-for-github, and so on.
   It reads the project from projects.js, so adding an app never needs a new page.
   Nothing in this file needs editing.
   ========================================================================== */
(() => {
  "use strict";

  const P = window.Portfolio;
  if (!P) return;
  const { $, h, svg, str, slug, money, isObject, PROJECTS, BASE, OWNER } = P;

  const view = $("#view");
  const description = $('meta[name="description"]');
  const fallbackDescription = description ? description.getAttribute("content") : "";
  let structured = null;

  const PERIODS = ["month", "year", "once", "lifetime"];
  const PERIOD_LONG = { month: "per month", year: "per year", once: "one-time payment", lifetime: "lifetime access" };
  const PERIOD_SHORT = { month: " a month", year: " a year", once: " one-time", lifetime: " lifetime" };

  /* ----------------------------------------------------------------- data */

  /* Plans are optional. A plan that is not complete is skipped, with a note in
     the browser console, rather than drawn half-working. */
  function readPlans(project) {
    return (Array.isArray(project.plans) ? project.plans : [])
      .map((item, index) => {
        const skip = (why) => {
          console.warn(`projects.js: "${project.name}" plans[${index}] was skipped. ${why}`);
          return null;
        };
        if (!isObject(item)) return skip("Each plan must be an object in { } braces.");
        const name = str(item.name, 40);
        if (!name) return skip("A plan needs a name.");
        if (typeof item.price !== "number" || !Number.isFinite(item.price) || item.price < 0) {
          return skip("A plan needs a price: a number, where 0 means free.");
        }
        const checkout = P.absoluteHttps(item.checkout);
        if (item.checkout && !checkout) {
          console.warn(`projects.js: "${project.name}" plans[${index}] has a checkout link that does not start with https://, so it was ignored.`);
        }
        return {
          name,
          price: item.price,
          currency: str(item.currency, 8).toUpperCase() || "INR",
          period: item.price === 0 ? "" : PERIODS.includes(item.period) ? item.period : "once",
          summary: str(item.summary, 220),
          features: (Array.isArray(item.features) ? item.features : [])
            .map((feature) => str(feature, 140))
            .filter(Boolean)
            .slice(0, 10),
          checkout,
          cta: str(item.cta, 30),
          badge: str(item.badge, 24),
          highlight: item.highlight === true,
        };
      })
      .filter(Boolean);
  }

  function readAccess(project) {
    return (Array.isArray(project.access) ? project.access : [])
      .map((item) => {
        if (typeof item === "string") return { what: "", why: str(item, 220) };
        if (isObject(item)) return { what: str(item.what, 80), why: str(item.why, 220) };
        return null;
      })
      .filter((item) => item && (item.what || item.why));
  }

  function readFaq(project) {
    return (Array.isArray(project.faq) ? project.faq : [])
      .map((item) => (isObject(item) ? { q: str(item.q, 160), a: str(item.a, 800) } : null))
      .filter((item) => item && item.q && item.a);
  }

  /* One line that sums up the plans, shown with the other facts. */
  function priceFact(plans) {
    if (!plans.length) return null;
    const paid = plans.filter((plan) => plan.price > 0);
    if (!paid.length) return "Free";
    /* Amounts in different currencies cannot be compared, so name no amount. */
    if (new Set(paid.map((plan) => plan.currency)).size > 1) {
      return paid.length < plans.length ? "Free, or paid plans" : "Paid plans";
    }
    const cheapest = paid.reduce((a, b) => (b.price < a.price ? b : a));
    const from = `${money(cheapest.price, cheapest.currency)}${PERIOD_SHORT[cheapest.period] || ""}`;
    return paid.length < plans.length ? `Free, or paid from ${from}` : `From ${from}`;
  }

  function structuredData(project, plans) {
    const store = (project.stores || []).find((entry) => P.safeUrl(entry.url));
    const data = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: project.name,
      description: project.summary,
      applicationCategory: P.kindInfo(project.kind).schema,
      url: store ? P.safeUrl(store.url) : undefined,
      author: { "@type": "Person", name: OWNER },
    };
    if (plans.length) {
      data.offers = plans.map((plan) => ({
        "@type": "Offer",
        name: plan.name,
        price: String(plan.price),
        priceCurrency: plan.currency,
        url: plan.checkout || undefined,
      }));
    }
    return data;
  }

  /* ---------------------------------------------------------------- parts */

  const crumb = (label) =>
    h(
      "p",
      { class: "crumb" },
      h("a", { href: `${BASE}#work` }, h("span", { "aria-hidden": "true", text: "\u2190 " }), label)
    );

  /* A titled block: the title on the left, the content on the right. The ids
     carry a prefix so they can never match a project id, which is the page's
     address. */
  function split(key, title, content, meta) {
    return h(
      "section",
      { class: "section wrap", "aria-labelledby": `pj-${key}-title` },
      h(
        "div",
        { class: "split" },
        h(
          "div",
          { class: "split__title" },
          h("h2", { id: `pj-${key}-title`, text: title }),
          meta && h("p", { class: "section__meta", text: meta })
        ),
        content
      )
    );
  }

  function planCard(plan) {
    const free = plan.price === 0;
    const label = plan.cta || (free ? "Get started" : `Get ${plan.name}`);
    let action = null;
    if (plan.checkout) {
      action = h("a", {
        class: "button " + (plan.highlight ? "button-primary" : "button-quiet"),
        href: plan.checkout,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `${label} (opens in a new tab)`,
        text: label,
      });
    } else if (!free) {
      action = h("p", { class: "plan__soon", text: "Coming soon" });
    }
    return h(
      "li",
      { class: "plan" + (plan.highlight ? " plan--featured" : "") },
      plan.badge && h("p", { class: "plan__badge", text: plan.badge }),
      h("h3", { class: "plan__name", text: plan.name }),
      h(
        "p",
        { class: "plan__price" },
        h("strong", { text: money(plan.price, plan.currency) }),
        !free && " ",
        !free && h("span", { text: PERIOD_LONG[plan.period] })
      ),
      plan.summary && h("p", { class: "plan__summary", text: plan.summary }),
      plan.features.length > 0 && h("ul", { class: "plan__features" }, plan.features.map((text) => h("li", { text }))),
      action
    );
  }

  /* A video starts as a plain card. Nothing is requested from YouTube until the
     visitor presses play, so the page carries no third-party code or tracking
     until they choose it. The player then comes from youtube-nocookie.com. */
  function videoCard(project, video, index, total) {
    const title = video.title || (total > 1 ? `Video ${index + 1}` : "Watch the video");
    const frame = h("div", { class: "video__frame" });
    const play = h(
      "button",
      { type: "button", class: "video__play" },
      h("span", { class: "video__art", "aria-hidden": "true" }, P.projectTile(project, true)),
      h(
        "span",
        { class: "video__btn", "aria-hidden": "true" },
        svg("svg", { class: "video__icon", viewBox: "0 0 24 24", focusable: "false" }, svg("path", { d: "M8 5.5v13l11-6.5z" }))
      ),
      h(
        "span",
        { class: "video__label" },
        h("span", { class: "sr-only", text: "Play video: " }),
        h("strong", { text: title }),
        h("small", { text: "YouTube video" })
      )
    );
    play.addEventListener("click", () => {
      const player = h("iframe", {
        class: "video__player",
        src: video.embed,
        title,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: true,
        referrerpolicy: "strict-origin-when-cross-origin",
      });
      frame.replaceChildren(player);
      /* The button is gone, so keep the keyboard where the video now is. */
      player.focus();
    });
    frame.append(play);
    return h(
      "figure",
      { class: "video" + (video.vertical ? " video--vertical" : "") },
      frame,
      h(
        "figcaption",
        { class: "video__cap" },
        h("a", {
          class: "textlink",
          href: video.watch,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": `${title}: watch on YouTube (opens in a new tab)`,
          text: "Watch on YouTube \u2197",
        })
      )
    );
  }

  function watchSection(project, videos) {
    return h(
      "section",
      { class: "section wrap", "aria-labelledby": "pj-watch-title" },
      h(
        "div",
        { class: "section__head" },
        h("h2", { id: "pj-watch-title", text: "Watch" }),
        h("p", { class: "section__meta", text: "Nothing loads from YouTube until you press play." })
      ),
      h(
        "div",
        { class: "videos" + (videos.length > 1 ? " videos--many" : "") },
        videos.map((video, index) => videoCard(project, video, index, videos.length))
      )
    );
  }

  function otherWork(project) {
    const others = PROJECTS.filter((entry) => entry !== project);
    if (!others.length) return null;
    return split("more", "More work", h("ul", { class: "more" }, others.map((entry) => P.projectRow(entry))));
  }

  /* ----------------------------------------------------------------- page */

  function show(project) {
    const plans = readPlans(project);
    const access = readAccess(project);
    const faq = readFaq(project);
    const kind = P.kindInfo(project.kind);

    const badges = (project.stores || []).map((entry, i) => P.storeBadge(project, entry, i === 0)).filter(Boolean);
    const links = (project.links || []).map((link) => P.externalLink(project, link)).filter(Boolean);
    const wantsSupport = project.support !== false;
    const supportLink =
      wantsSupport &&
      h("a", { class: "textlink", href: `${BASE}support/`, "data-needs": "support", text: "Support this project" });

    const facts = P.factsOf(project);
    if (!facts.some(([label]) => label.toLowerCase() === "type")) facts.unshift(["Type", kind.one]);
    const price = priceFact(plans);
    if (price && !facts.some(([label]) => label.toLowerCase() === "price")) facts.push(["Price", price]);

    const where = P.whereLine(project);

    const head = h(
      "div",
      { class: "pagehead wrap" },
      crumb("All work"),
      h(
        "div",
        { class: "pagehead__id" },
        P.projectTile(project, true),
        h(
          "div",
          null,
          h("h1", { tabindex: "-1", text: project.name }),
          where && h("p", { class: "project__where" }, where)
        )
      ),
      project.summary && h("p", { class: "pagehead__lead", text: project.summary }),
      h("div", { class: "actions" }, badges, links, supportLink),
      h(
        "dl",
        { class: "specs" },
        facts.map(([label, value]) => h("div", null, h("dt", { text: label }), h("dd", { text: P.formatFact(value) })))
      )
    );

    const points = (Array.isArray(project.points) ? project.points : []).map((point) => str(point, 300)).filter(Boolean);
    const what = points.length
      ? split("what", "What it does", h("ul", { class: "features" }, points.map((text) => h("li", { text }))))
      : null;

    const videos = P.videosOf(project);
    const watch = videos.length ? watchSection(project, videos) : null;

    const shots = (Array.isArray(project.screenshots) ? project.screenshots : [])
      .map((shot) => (typeof shot === "string" ? { src: shot } : shot))
      .filter((shot) => isObject(shot) && shot.src);
    const gallery = shots.length
      ? h(
          "section",
          { class: "section wrap gallery", "aria-labelledby": "pj-shots-title" },
          h("div", { class: "section__head" }, h("h2", { id: "pj-shots-title", text: "Screenshots" })),
          h(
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
        )
      : null;

    const pricing = plans.length
      ? h(
          "section",
          { class: "section wrap", "aria-labelledby": "pj-plans-title" },
          h(
            "div",
            { class: "section__head" },
            h("h2", { id: "pj-plans-title", text: "Plans" }),
            h("p", { class: "section__meta", text: "Payment is handled on the provider\u2019s own page." })
          ),
          h("ul", { class: "plans" }, plans.map(planCard))
        )
      : null;

    const reach = access.length
      ? split(
          "access",
          "What it can access",
          h(
            "ul",
            { class: "access" },
            access.map((item) =>
              h("li", null, item.what && h("strong", { text: item.what }), item.why && h("span", { text: item.why }))
            )
          )
        )
      : null;

    const questions = faq.length
      ? split(
          "faq",
          "Questions",
          h(
            "div",
            { class: "faq" },
            faq.map((item) => h("details", null, h("summary", { text: item.q }), h("p", { text: item.a })))
          )
        )
      : null;

    const band = wantsSupport ? P.supportBand() : null;

    document.title = `${project.name} | ${OWNER}`;
    if (description) description.setAttribute("content", str(project.summary, 300) || fallbackDescription);
    structured = P.addJsonLd(structuredData(project, plans));

    view.replaceChildren(...[head, what, watch, gallery, pricing, reach, questions, band, otherWork(project)].filter(Boolean));
  }

  function missing() {
    document.title = `Project not found | ${OWNER}`;
    if (description) description.setAttribute("content", fallbackDescription);
    view.replaceChildren(
      h(
        "div",
        { class: "pagehead wrap" },
        crumb("All work"),
        h("h1", { tabindex: "-1", text: "Project not found" }),
        h("p", { class: "pagehead__lead", text: "There is no project at this address. It may have moved." }),
        h("div", { class: "actions" }, h("a", { class: "button button-primary", href: `${BASE}#work`, text: "See all work" }))
      )
    );
  }

  /* ---------------------------------------------------------------- router */

  function currentId() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch (_) {
      return "";
    }
  }

  function render(moveFocus) {
    const wanted = currentId();
    if (!wanted) {
      location.replace(`${BASE}#work`);
      return;
    }
    if (structured) {
      structured.remove();
      structured = null;
    }
    const project = PROJECTS.find((entry) => P.projectId(entry) === slug(wanted));
    if (project) show(project);
    else missing();

    if (moveFocus) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      const heading = $("h1", view);
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  window.addEventListener("hashchange", () => render(true));
  render(false);
})();
