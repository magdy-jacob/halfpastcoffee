/**
 * Every word on the site lives here. Edit this file to change copy;
 * layout components never hard-code text.
 *
 * Section ids double as nav anchors on both `/` and `/classic`.
 */

export type Cta = {
  label: string;
  href: string;
  variant: "solid" | "link";
};

export const content = {
  brand: {
    wordmark: "COPPER CUP",
    tagline: "Slow Roasted, Daily",
  },

  meta: {
    title: "COPPER CUP · Slow Roasted, Daily",
    description:
      "Small-batch coffee roasted slow and poured fresh every morning. Order for pickup in 15 minutes or get it delivered.",
  },

  nav: {
    links: [
      { label: "Home", href: "#home" },
      { label: "Coffee", href: "#coffee" },
      { label: "Brewing", href: "#brewing" },
      { label: "Reviews", href: "#reviews" },
      { label: "Shop", href: "#shop" },
    ],
    menuOpen: "Open menu",
    menuClose: "Close menu",
    scrollLink: { label: "Scroll view", href: "/" },
  },

  hero: {
    id: "home",
    scene: "hero",
    eyebrow: "SMALL-BATCH, ROASTED DAILY",
    title: "COFFEE, MEET MORNING",
    body: "Creamy, caramel-kissed cups pulled fresh every morning. Order in two taps.",
    ctas: [
      { label: "Order Now", href: "#shop", variant: "solid" },
      { label: "Learn More", href: "#coffee", variant: "link" },
    ] satisfies readonly Cta[],
    scrollHint: "Scroll to explore",
  },

  goodStuff: {
    id: "coffee",
    scene: "goodstuff",
    label: "SECTION 02",
    title: "THE SLOW POUR",
    body: "Espresso poured slow over cold milk and house-made caramel. No syrups you can't pronounce, no shortcuts, just the good stuff in every glass.",
    ctas: [
      { label: "Order Now", href: "#shop", variant: "solid" },
      { label: "Learn More", href: "#brewing", variant: "link" },
    ] satisfies readonly Cta[],
  },

  sip: {
    id: "brewing",
    scene: "sip",
    label: "SECTION 03",
    title: "YOUR CUP, YOUR WAY",
    body: "Iced, hot, or straight from the cup on the way to work. Three sizes, one roast.",
    ctas: [{ label: "See the menu", href: "#shop", variant: "solid" }] satisfies readonly Cta[],
  },

  finale: {
    id: "shop",
    scene: "finale",
    title: "YOUR CUP IS WAITING",
    body: "Order for pickup in 15 minutes, or get it delivered to your door.",
    ctas: [{ label: "Order Now", href: "#shop", variant: "solid" }] satisfies readonly Cta[],
  },

  // Placeholder quotes: replace with real reviews before launch.
  reviews: {
    id: "reviews",
    label: "REVIEWS",
    title: "What regulars say",
    quotes: [
      { quote: "The caramel iced latte is my whole personality now.", name: "Placeholder, regular" },
      { quote: "Ordered on the bus, picked it up still cold. Perfect.", name: "Placeholder, commuter" },
      { quote: "Creamy without being sweet. I come back every morning.", name: "Placeholder, local" },
    ],
  },

  // Placeholder details: replace with the real shop's info.
  footer: {
    hoursTitle: "Opening hours",
    hours: [
      { days: "Mon – Fri", time: "7:00 – 18:00" },
      { days: "Sat", time: "8:00 – 17:00" },
      { days: "Sun", time: "9:00 – 15:00" },
    ],
    addressTitle: "Find us",
    address: ["12 Caramel Lane", "Old Town, 10115"],
    socialTitle: "Say hello",
    social: [
      { label: "Instagram", href: "#" },
      { label: "TikTok", href: "#" },
      { label: "X", href: "#" },
    ],
    legal: "Roasted slow, poured fresh.",
  },


  loading: "Loading frames",
} as const;

export type Content = typeof content;
