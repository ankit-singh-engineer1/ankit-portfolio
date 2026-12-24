/* ==========================================================================
   site.js

   The second file you edit (the first is projects.js). It holds your name,
   your contact details and your pay options.

   HOW PAYING WORKS
   Visitors pay on the provider's own page, or in their UPI app. This site
   never sees a card number or a bank login, so there is nothing to host and
   nothing to secure.

   KEEP SECRETS OUT OF THIS FILE
   Everything in this repository is public. Put only public things here:
   payment-page links, a UPI ID, a sponsor page. Never paste an API key, a key
   secret, a webhook secret or a password.

   The "Support" link in the menu is always there. Until you add a method to
   support.methods, the Support page lists free ways to help instead (rate an
   extension, share the site, send feedback), and the "Support the work"
   sections on the home page and on project pages stay hidden. Add a method
   and the page shows it first, and those sections appear on their own.

   THREE KINDS OF PAY OPTION
     link   A button that opens a payment page hosted elsewhere: Razorpay
            (razorpay.me or a Payment Page), GitHub Sponsors, PayPal.me,
            Buy Me a Coffee, Ko-fi, a Stripe Payment Link, Gumroad, and so on.
            { type: "link", label, url, region?, currency?, lead?, note? }

     upi    A QR code, plus an "Open UPI app" button on phones, for one UPI ID.
            Visitors pick one of the amounts you list, or any amount.
            { type: "upi", vpa, payee?, amounts?, region?, note? }

     copy   A value to copy, such as a PayPal e-mail or bank transfer details.
            { type: "copy", label, value, region?, note? }

   FIELDS
     label     Name shown on the card and the button ("Razorpay").
     url       Link only. Must start with https://
     vpa       UPI only. Your UPI ID, for example "yourname@bank".
     payee     UPI only. The name people see in their UPI app. Defaults to name.
     amounts   UPI only. Whole rupees, for example [49, 99, 199]. Up to six.
     value     Copy only. The text people copy.
     region    Small tag, for example "India" or "Worldwide".
     currency  Small tag, for example "INR" or "USD".
     lead      Small text above the button label. Defaults to "Support with".
     note      One short sentence under the name.
     id        Optional. The address of the card, as in /support/#razorpay.

   The first method is the main button in the "Support the work" sections.

   CONTACT (both optional; set one to "" to hide its button)
     email     Used by the "Email me" button on the Support page. The
               "Let's connect" button in the page header has its own copy
               in the HTML pages.
     youtube   Your channel, linked from the page footer and the Support page.
               Videos for each project are set in projects.js (see "video").
   ========================================================================== */

window.SITE = {
  name: "Ankit Singh",
  email: "ankit.singh.engineer1@gmail.com",
  youtube: "https://www.youtube.com/channel/UCyok-F_IoYM9rpK2bXP9b2Q",

  support: {
    headline: "Support the work",
    intro:
      "If one of my extensions saves you time, you can chip in toward its upkeep. It is entirely optional.",
    note: "Each option opens the provider\u2019s own page or your UPI app. This site never sees your payment details.",

    methods: [
      /* ----------------------------------------------------------------------
         EXAMPLES: copy one, remove the comment markers and fill in your own
         details. Replace every YOUR-... value. These are samples, not real.

      { type: "link", label: "Razorpay", region: "India", currency: "INR",
        url: "https://razorpay.me/@YOUR-HANDLE",
        note: "One-time payment in rupees." },

      { type: "upi", vpa: "yourname@bank", payee: "Ankit Singh",
        amounts: [49, 99, 199],
        note: "Scan with any UPI app, or open your UPI app on this phone." },

      { type: "link", label: "GitHub Sponsors", region: "Worldwide", currency: "USD",
        url: "https://github.com/sponsors/YOUR-GITHUB-NAME",
        lead: "Sponsor on",
        note: "Monthly or one-time. A GitHub account is needed." },

      { type: "link", label: "Buy Me a Coffee", region: "Worldwide",
        url: "https://buymeacoffee.com/YOUR-HANDLE" },

      { type: "link", label: "PayPal", region: "Worldwide",
        url: "https://paypal.me/YOUR-HANDLE" },

      { type: "copy", label: "PayPal e-mail", value: "you@example.com",
        region: "Worldwide" },
      ---------------------------------------------------------------------- */
    ],
  },
};
