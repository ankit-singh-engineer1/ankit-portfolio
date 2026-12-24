/* ==========================================================================
   support.js
   The Support page. It draws every pay option listed in site.js (payment
   links, UPI with a QR code, values to copy), then a few free ways to help.
   Until a pay option is added, the free ways are the whole page.
   Nothing here needs editing.
   ========================================================================== */
(() => {
  "use strict";

  const P = window.Portfolio;
  if (!P) return;
  const { $, h, svg, money, BASE, OWNER, SITE, PROJECTS } = P;

  const view = $("#view");
  const cfg = P.support();

  /* One polite message area for the whole page ("Copied", and so on). */
  const status = h("p", { class: "sr-only", role: "status" });
  let statusTimer;

  function say(message) {
    status.textContent = "";
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      status.textContent = message;
    }, 50);
  }

  /* -------------------------------------------------------------- copying */

  const copyText = P.copyText;

  function selectContents(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  /* A button that copies `text`. `shown` is the element that holds the same
     text on the page, so it can be selected by hand if copying is blocked. */
  function copyButton(label, text, noun, shown) {
    const button = h("button", { type: "button", class: "button button-quiet", text: label });
    let timer;
    button.addEventListener("click", async () => {
      const done = await copyText(text);
      clearTimeout(timer);
      if (done) {
        button.textContent = "Copied";
        say(`${noun} copied`);
      } else if (shown) {
        button.textContent = "Select and copy";
        say(`Copying was blocked. The ${noun} is selected. Press Control and C to copy it.`);
        selectContents(shown);
      } else {
        button.textContent = "Copy failed";
        say("Copying was blocked by the browser.");
      }
      timer = setTimeout(() => {
        button.textContent = label;
      }, 2400);
    });
    return button;
  }

  /* ------------------------------------------------------------------- QR */

  /* Draws the code as one SVG path: black on white, with the four-module quiet
     zone that scanners expect. It is not themed, because it has to stay readable. */
  function qrSvg(text, label) {
    const lib = window.uqr;
    if (!lib || typeof lib.encode !== "function") return null;
    let rows;
    try {
      /* encode() returns { size, data, ... }, where data is a grid of true and false. */
      rows = lib.encode(text, { ecc: "M", border: 0 }).data;
    } catch (_) {
      return null;
    }
    if (!Array.isArray(rows) || !rows.length) return null;
    const size = rows.length;
    const quiet = 4;
    const span = size + quiet * 2;
    let path = "";
    rows.forEach((row, y) => {
      let x = 0;
      while (x < size) {
        if (!row[x]) {
          x += 1;
          continue;
        }
        const start = x;
        while (x < size && row[x]) x += 1;
        path += `M${start} ${y}h${x - start}v1h-${x - start}z`;
      }
    });
    return svg(
      "svg",
      {
        class: "qr",
        viewBox: `${-quiet} ${-quiet} ${span} ${span}`,
        role: "img",
        "aria-label": label,
        focusable: "false",
        "shape-rendering": "crispEdges",
      },
      svg("rect", { x: -quiet, y: -quiet, width: span, height: span, fill: "#fff" }),
      svg("path", { d: path, fill: "#000" })
    );
  }

  /* -------------------------------------------------------------- methods */

  function linkAction(method) {
    return h(
      "div",
      { class: "actions" },
      h(
        "a",
        {
          class: "badge badge--primary",
          href: method.url,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": `${method.lead} ${method.label} (opens in a new tab)`,
        },
        h("small", { text: method.lead }),
        " ",
        h("strong", { text: method.label })
      )
    );
  }

  function copyAction(method) {
    const value = h("code", { class: "value", text: method.value });
    return h("div", { class: "copy" }, value, copyButton("Copy", method.value, method.label, value));
  }

  function upiAction(method) {
    let amount = 0;
    const qrBox = h("div", { class: "upi__qr" });
    const open = h("a", { class: "button button-primary upi__open", href: P.upiUri(method, 0), text: "Open UPI app" });

    function paint() {
      const uri = P.upiUri(method, amount);
      const who = method.payee;
      const label = amount
        ? `QR code to pay ${who} ${money(amount, "INR")} by UPI`
        : `QR code to pay ${who} by UPI. Any amount.`;
      const code = qrSvg(uri, label);
      qrBox.replaceChildren(
        code || h("p", { class: "upi__missing", text: "The QR code could not be drawn here. Use the UPI ID instead." })
      );
      open.setAttribute("href", uri);
    }

    const name = `amount-${method.id}`;
    const choices = [{ value: 0, text: "Any amount" }, ...method.amounts.map((n) => ({ value: n, text: money(n, "INR") }))];
    const amounts =
      method.amounts.length > 0
        ? h(
            "fieldset",
            { class: "upi__amounts" },
            h("legend", { text: "Amount" }),
            h(
              "div",
              { class: "chips" },
              choices.map((choice, i) => {
                const input = h("input", { type: "radio", name, value: String(choice.value), checked: i === 0 });
                input.addEventListener("change", () => {
                  if (!input.checked) return;
                  amount = choice.value;
                  paint();
                  say(choice.value ? `Amount set to ${choice.text}. The QR code was updated.` : "Any amount. The QR code was updated.");
                });
                return h("label", { class: "chip" }, input, h("span", { text: choice.text }));
              })
            )
          )
        : null;

    const id = h("code", { class: "value", text: method.vpa });
    paint();

    return h(
      "div",
      { class: "upi" },
      qrBox,
      h(
        "div",
        { class: "upi__side" },
        amounts,
        h("div", { class: "upi__id" }, h("span", { text: "UPI ID" }), id),
        h("div", { class: "actions" }, open, copyButton("Copy UPI ID", method.vpa, "UPI ID", id))
      )
    );
  }

  function methodRow(method) {
    const tags = [method.region, method.currency].filter(Boolean);
    const action = method.type === "link" ? linkAction(method) : method.type === "upi" ? upiAction(method) : copyAction(method);
    return h(
      "li",
      { class: "method", id: method.id },
      h(
        "div",
        null,
        h("h2", { class: "method__name", text: method.label }),
        tags.length > 0 && h("ul", { class: "tags", "aria-label": "Details" }, tags.map((tag) => h("li", { class: "tag", text: tag })))
      ),
      h("div", { class: "method__body" }, method.note && h("p", { class: "method__note", text: method.note }), action)
    );
  }

  /* ------------------------------------------------------------------ page */

  function head(title, lead) {
    return h(
      "div",
      { class: "pagehead wrap" },
      h("p", { class: "crumb" }, h("a", { href: BASE || "./" }, h("span", { "aria-hidden": "true", text: "\u2190 " }), "Home")),
      h("h1", { tabindex: "-1", text: title }),
      lead && h("p", { class: "pagehead__lead", text: lead })
    );
  }

  /* ------------------------------------------------------ free ways to help */

  const REVIEWABLE = new Set(["chrome", "edge", "firefox", "play", "appstore"]);
  const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

  function outLink(text, href, label) {
    return h("a", {
      class: "textlink",
      href,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": `${label} (opens in a new tab)`,
      text: `${text} \u2197`,
    });
  }

  /* One line per project, each with its own links. Projects with none are left out. */
  function projectList(entries) {
    const rows = entries.filter((entry) => entry.links.length > 0);
    if (!rows.length) return null;
    return h(
      "ul",
      { class: "rate" },
      rows.map(({ project, links }) =>
        h(
          "li",
          { class: "rate__item" },
          P.projectTile(project),
          h("div", { class: "rate__text" }, h("strong", { text: project.name }), h("div", { class: "rate__links" }, links))
        )
      )
    );
  }

  function rateList() {
    return projectList(
      PROJECTS.filter((project) => (project.status || "live") !== "soon").map((project) => ({
        project,
        links: (project.stores || [])
          .filter((entry) => REVIEWABLE.has(entry.store))
          .map((entry) => {
            const url = P.safeUrl(entry.url);
            const name = entry.name || (P.STORES[entry.store] || {}).name;
            return url && name ? outLink(name, url, `Rate ${project.name} on ${name}`) : null;
          })
          .filter(Boolean),
      }))
    );
  }

  function issueList() {
    return projectList(
      PROJECTS.map((project) => {
        const url = P.issuesUrl(project);
        return { project, links: url ? [outLink("Open an issue on GitHub", url, `Open an issue on GitHub for ${project.name}`)] : [] };
      })
    );
  }

  /* The address people share is the home page, whichever page they are on. */
  function homeUrl() {
    const url = new URL(BASE || "./", location.href);
    url.search = "";
    url.hash = "";
    return url.href;
  }

  function shareActions() {
    const url = homeUrl();
    const copy = copyButton("Copy link", url, "Link", null);
    copy.className = "button button-quiet";
    const buttons = [];
    if (typeof navigator.share === "function") {
      const share = h("button", { type: "button", class: "button button-primary", text: "Share" });
      share.addEventListener("click", async () => {
        try {
          await navigator.share({ title: OWNER, text: `Browser extensions and projects by ${OWNER}.`, url });
        } catch (_) {
          /* Closing the share sheet is not an error, and Copy link is right beside it. */
        }
      });
      buttons.push(share);
    } else {
      copy.className = "button button-primary";
    }
    buttons.push(copy);
    return h("div", { class: "actions" }, buttons);
  }

  function feedbackBody() {
    const email = typeof SITE.email === "string" ? SITE.email.trim() : "";
    const actions = EMAIL_RE.test(email)
      ? h(
          "div",
          { class: "actions" },
          h("a", {
            class: "button button-primary",
            href: `mailto:${email}?subject=${encodeURIComponent("Feedback")}`,
            text: "Email me",
          })
        )
      : null;
    const issues = issueList();
    if (!actions && !issues) return null;
    return [actions, issues && h("p", { class: "method__sub", text: "Or report a problem where it can be tracked:" }), issues];
  }

  function helpRow(id, title, note, body) {
    return h(
      "li",
      { class: "method", id },
      h("div", null, h("h3", { class: "method__name", text: title })),
      h("div", { class: "method__body" }, note && h("p", { class: "method__note", text: note }), body)
    );
  }

  function helpRows() {
    const rows = [];
    const rate = rateList();
    if (rate) rows.push(helpRow("help-rate", "Rate or review", "A short review on the store helps other people find the project.", rate));
    rows.push(helpRow("help-share", "Share it", "Know someone who would use it? Send them the link.", shareActions()));
    const feedback = feedbackBody();
    if (feedback) rows.push(helpRow("help-feedback", "Send feedback", "Found a bug, or want something added? Tell me.", feedback));
    const channel = P.absoluteHttps(SITE.youtube);
    if (channel) {
      rows.push(
        helpRow(
          "help-youtube",
          "Watch and subscribe",
          "Follow along on YouTube.",
          h(
            "div",
            { class: "actions" },
            h("a", {
              class: "button button-quiet",
              href: channel,
              target: "_blank",
              rel: "noopener noreferrer",
              "aria-label": "Open my YouTube channel (opens in a new tab)",
              text: "Open my YouTube channel \u2197",
            })
          )
        )
      );
    }
    return rows;
  }

  function render() {
    document.title = `${cfg.headline} | ${OWNER}`;
    const paid = cfg.methods.length > 0;

    const pay = paid
      ? h(
          "section",
          { class: "wrap methods-wrap", "aria-label": "Ways to support" },
          h("ul", { class: "methods" }, cfg.methods.map(methodRow)),
          cfg.note && h("p", { class: "fine", text: cfg.note })
        )
      : null;

    const free = h(
      "section",
      { class: "wrap methods-wrap", "aria-labelledby": "help-title" },
      h("h2", { id: "help-title", class: paid ? "help__title" : "sr-only", text: paid ? "More ways to help" : "Ways to help" }),
      h("ul", { class: "methods" }, helpRows())
    );

    view.replaceChildren(
      ...[
        head(cfg.headline, paid ? cfg.intro : "Ratings, shares and feedback all help, and none of them cost anything."),
        pay,
        free,
        status,
      ].filter(Boolean)
    );

    /* The cards are drawn after load, so jump to a link such as support/#upi ourselves. */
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
  }

  render();
})();
