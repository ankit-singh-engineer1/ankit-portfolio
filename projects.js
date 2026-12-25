/* ==========================================================================
   projects.js

   This is the one file you edit to keep the site current.
   The page reads PROJECTS in the order listed here, so put the project
   you most want people to open first at the top.

   TO ADD A NEW APP
   1. Copy the template at the bottom of this file into the list.
   2. Fill in the fields, then commit and push. GitHub Pages updates itself.

   FIELDS
     id        Short url-safe name, lowercase with dashes. It becomes the address
               of the project's own page (projects/#your-id) and the deep link
               on the home page (#your-id). Give each project a different id.
     name      Shown as the project title.
     kind      extension | android | ios | web | desktop | cli
               When you have more than one kind, a filter appears on its own.
     glyph     Placeholder artwork until you add a real icon:
               themes | chat | tasks | app | phone | camera | plane | wallet | globe | code
     icon      Optional path to a real icon, for example "assets/img/my-app.png"
               (square PNG, 128 px or larger). It replaces the glyph.
     status    live (default) | beta | soon
     summary   One or two sentences, shown large.
     points    Up to four short lines that say what it does.
     facts     [label, value] pairs shown beside the project. Dates written as
               YYYY-MM-DD are formatted for you. Update Version and Updated when
               you ship a release.
     stores    Where people can get it. Each entry is { store, url }.
               store: chrome | edge | firefox | play | appstore | web | github
               The first entry becomes the main button.
     links     Optional extra links, for example { label: "Privacy policy", url }.
     video     Optional YouTube video, shown as a "Watch" section on the project's
               own page. Paste the link in any form (youtube.com/watch, youtu.be,
               a Short, or just the 11-character id):
                 video: "https://youtu.be/XXXXXXXXXXX",
               Give it a title, or list several, like this:
                 video: [
                   { url: "https://youtu.be/XXXXXXXXXXX", title: "60-second tour" },
                   "https://www.youtube.com/shorts/YYYYYYYYYYY",
                 ],
               Nothing is requested from YouTube until a visitor presses play.
     issues    Optional https:// link where people report a problem, for example
               your GitHub issues page. It appears on the Support page.
     screenshots
               Optional images shown as a scrolling strip under the project.
               Each entry is a path such as "assets/img/shots/my-app-1.png", or
               { src: "...", alt: "What the screenshot shows" } for better alt text.
     legal     Optional fine print. It is collected into the page footer.

   OPTIONAL, FOR THE PROJECT'S OWN PAGE (all of these can be left out)
     plans     Prices for a paid version. Each plan is
                 { name, price, currency?, period?, summary?, features?,
                   checkout?, cta?, badge?, highlight? }
               price is a number, and 0 means free. currency defaults to "INR".
               period is month | year | once | lifetime, and defaults to once.
               checkout is the https:// link to your payment page (a Razorpay
               Payment Page, a Stripe Payment Link, Gumroad, Lemon Squeezy...).
               A paid plan with no checkout shows "Coming soon". highlight: true
               draws the plan with an accent border, and badge adds a label such
               as "Most popular".
               The site only links to that page. It cannot unlock anything inside
               your app: the app, or your payment provider, has to do that.
     access    What the app can see and why, shown as "What it can access".
               Each entry is { what, why }, or a plain sentence.
     faq       Questions and answers, each { q, a }.
     support   Set to false to hide the "Support the work" block on this
               project's page. The pay options themselves live in site.js.
   ========================================================================== */

window.PROJECTS = [
  {
    id: "theme-studio-for-github",
    name: "Theme Studio for GitHub",
    kind: "extension",
    glyph: "themes",
    summary:
      "Re-skin GitHub with handcrafted themes, animated backgrounds and cinematic effects with sound for stars, forks and merges.",
    points: [
      "More than 30 themes, or build your own by changing six colors, the particles, the background scene, the sound pack and the corner style.",
      "Sixteen kinds of action get their own effect, from stars and forks to merges and approvals, each with its own sound and on/off switch.",
      "The whole site is restyled, not just the background: code, diffs, menus, forms, issues, pull requests, Actions, settings and gists.",
      "Runs only on github.com and gist.github.com. No account, no server, no analytics.",
    ],
    facts: [
      ["Version", "1.0.4"],
      ["Updated", "2026-12-04"],
      ["Runs on", "github.com and gist.github.com"],
      ["Size", "205 KiB"],
      ["Rating", "5.0 from 2 ratings"],
    ],
    stores: [
      {
        store: "chrome",
        url: "https://chromewebstore.google.com/detail/theme-studio-for-github/mjkhmimoondlkfceimdknhnoebfhdbhg",
      },
      {
        store: "edge",
        url: "https://microsoftedge.microsoft.com/addons/detail/theme-studio-for-github/mampjgnhhgmaejbgjjdmlepkdgcofhgj",
      },
    ],
    links: [
      {
        label: "Privacy policy",
        url: "https://github.com/ankit-singh-engineer1/Theme-Studio-for-GitHub/blob/main/PRIVACY.md",
      },
    ],
    video: { url: "https://youtu.be/6vcxCU0L934", title: "Theme Studio for GitHub demo" },
    issues: "https://github.com/ankit-singh-engineer1/theme-studio-for-github/issues",
    legal:
      "Theme Studio for GitHub is an independent project. It is not affiliated with, endorsed by or sponsored by GitHub, Inc. or Microsoft. GitHub and the Octocat are trademarks of GitHub, Inc.",
  },

  {
    id: "theme-studio-for-claude",
    name: "Theme Studio for Claude",
    kind: "extension",
    glyph: "chat",
    summary:
      "An unofficial theme studio for claude.ai, with themes, animated scenes and cinematic effects with sound that react as you chat.",
    points: [
      "57 themes in four families: Classics, Cinematic, Light, and Heroes & Worlds. Star your favorites to pin them to the top.",
      "11 animated background scenes, from aurora skies to falling petals, matched to each theme.",
      "Effects for ten moments of a chat, such as sending, thinking, a finished reply and artifacts. Every one can be switched off.",
      "Four sound packs, all synthesized live in the browser. No analytics, no ads, nothing loaded from the internet.",
    ],
    facts: [
      ["Version", "1.0.2"],
      ["Updated", "2026-11-17"],
      ["Runs on", "claude.ai"],
      ["Size", "206 KiB"],
    ],
    stores: [
      {
        store: "chrome",
        url: "https://chromewebstore.google.com/detail/theme-studio-for-claude/icaimdgiihpbfmnldddcofdecmchdcho",
      },
      {
        store: "edge",
        url: "https://microsoftedge.microsoft.com/addons/detail/theme-studio-for-claude/mmbbcmhcbkkoepaihecikckoicoklfge",
      },
    ],
    links: [
      {
        label: "Privacy policy",
        url: "https://github.com/ankit-singh-engineer1/Theme-Studio-for-Claude/blob/main/PRIVACY.md",
      },
    ],
    video: { url: "https://youtu.be/z3Ya1JeHP6g", title: "Theme Studio for Claude demo" },
    issues: "https://github.com/ankit-singh-engineer1/theme-studio-for-claude/issues",
    legal:
      "Theme Studio for Claude is an independent project. It is not affiliated with, endorsed by or sponsored by Anthropic. Claude is a trademark of Anthropic.",
  },

  {
    id: "task-board-scheduled-reminders",
    name: "Task Board \u2014 Scheduled Reminders",
    kind: "extension",
    glyph: "tasks",
    summary:
      "Schedule tasks with reminders, track time per website, and see live weather, all in a side panel that never interrupts your tab.",
    points: [
      "Schedule daily tasks and set reminders for them.",
      "See how much time you spend on every website.",
      "Live weather and memory monitoring sit alongside your tasks.",
      "Lightweight, and your data is stored locally in your browser.",
    ],
    facts: [
      ["Version", "1.2.0"],
      ["Updated", "2026-11-17"],
      ["Runs in", "Chrome\u2019s side panel"],
      ["Size", "89 KiB"],
    ],
    stores: [
      {
        store: "chrome",
        url: "https://chromewebstore.google.com/detail/task-board-%E2%80%94-scheduled-re/ldokmoinkgkicenaionnohghcgnmpkkn",
      },
    ],
    links: [
      {
        label: "Privacy policy",
        url: "https://ankit-singh-engineer1.github.io/Task-Board-Scheduled-Reminders/privacy.html",
      },
    ],
    video: { url: "https://youtu.be/2mnxLEGPnJs", title: "Task Board demo" },
    issues: "https://github.com/ankit-singh-engineer1/Task-Board-Scheduled-Reminders/issues",
  },

  /* ------------------------------------------------------------------------
     TEMPLATE: copy this block, remove the comment markers and fill it in.

  {
    id: "my-new-app",
    name: "My New App",
    kind: "android",
    glyph: "phone",
    // icon: "assets/img/my-new-app.png",
    status: "live",
    summary: "One or two sentences about what it does and who it is for.",
    points: [
      "First thing it does.",
      "Second thing it does.",
    ],
    facts: [
      ["Version", "1.0.0"],
      ["Updated", "2027-01-15"],
      ["Works on", "Android 8 and newer"],
    ],
    stores: [
      { store: "play", url: "https://play.google.com/store/apps/details?id=com.example.app" },
    ],
    links: [
      { label: "Privacy policy", url: "https://example.com/privacy" },
    ],
    // screenshots: [
    //   { src: "assets/img/shots/my-new-app-1.png", alt: "The home screen" },
    // ],

    // Optional: a YouTube video, and where people report problems.
    // video: "https://youtu.be/XXXXXXXXXXX",
    // issues: "https://github.com/YOUR-NAME/my-new-app/issues",

    // Optional: show prices on the project's page.
    // plans: [
    //   { name: "Free", price: 0, features: ["The basics"] },
    //   { name: "Pro", price: 199, currency: "INR", period: "year",
    //     summary: "Everything, for one year.",
    //     features: ["Everything in Free", "The extra feature"],
    //     checkout: "https://example.com/YOUR-PAYMENT-PAGE",
    //     highlight: true, badge: "Most popular" },
    // ],

    // Optional: what the app can access, and common questions.
    // access: [
    //   { what: "example.com", why: "To change how that site looks." },
    // ],
    // faq: [
    //   { q: "Does it collect my data?", a: "No. Everything stays in your browser." },
    // ],
  },
  ------------------------------------------------------------------------ */
];
