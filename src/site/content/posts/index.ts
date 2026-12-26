export interface BlogSubsection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface BlogArticle {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly takeaway: string;
  readonly excerpt: string;
  readonly heroImageSrc: string;
  readonly heroImageAlt: string;
  readonly featured?: boolean;
  readonly isSampleDraft: true;
  readonly introduction: string;
  readonly subsections: readonly BlogSubsection[];
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly relatedSlugs: readonly string[];
}

export const BLOG_ARTICLES: readonly BlogArticle[] = [
  {
    id: "post-palm-to-shell",
    slug: "palm-to-shell",
    title: "From Palm to Shell",
    takeaway:
      "Follow the tender coconut from young harvest through crown trimming and chilled serving.",
    excerpt:
      "How VivaCoco keeps tender coconut water inside its original shell from harvest to first sip—without knives or pouring.",
    heroImageSrc: "/grove.webp",
    heroImageAlt: "Coconut palm grove under clear morning light",
    featured: true,
    isSampleDraft: true,
    introduction:
      "Fresh tender coconut water tastes brightest when it stays inside the very shell it grew in. Rather than splitting shells early and transferring water into plastic bottles or pitchers, VivaCoco prepares the whole fruit so hosts, cafés and families can chill, open and serve straight from the natural coconut.",
    subsections: [
      {
        id: "harvesting-young",
        heading: "1. Harvesting while the water is naturally sweet",
        paragraphs: [
          "Every palm grows frond by frond into the sunlight while young green coconuts fill beneath their husks with crisp, naturally sweet water. Harvesting at the tender stage matters: young coconuts carry generous water volume and a clean finish that stays balanced without added sugar or flavourings.",
          "Because the water remains sealed inside its original shell right after harvest, nothing touches the drink until you fit the cap and straw at the table. That simple choice keeps the experience faithful to the fruit itself.",
        ],
      },
      {
        id: "signature-crown-trim",
        heading: "2. The signature crown trim",
        paragraphs: [
          "Traditional tender coconuts require a heavy cleaver, a steady cutting block and care around guests or busy service counters. VivaCoco removes that prep hurdle before delivery by trimming the crown cleanly and creating a neat opening at the top of the shell.",
          "Look for the VivaCoco palm mark on the trimmed coconut. That mark signals to family members, bartenders and catering teams that the fruit is already prepared for cap placement and ready for service once chilled.",
        ],
      },
      {
        id: "chilling-and-serving",
        heading: "3. Chilling and serving straight from the shell",
        paragraphs: [
          "Store trimmed coconuts chilled in a refrigerator or ice tub until you are ready to serve. When guests arrive, line up the stem of the green cap with the prepared opening, press gently until the disc rests flat on top, and guide the green straw through the centre hole.",
          "There is no knife work, no messy pouring between glasses and no extra glassware to wash afterward. Each coconut becomes its own natural cup from palm to first sip.",
        ],
      },
    ],
    ctaLabel: "Explore the tender coconut",
    ctaHref: "/product",
    relatedSlugs: ["open-your-coconut", "serving-ideas"],
  },
  {
    id: "post-open-your-coconut",
    slug: "open-your-coconut",
    title: "How to Open Your VivaCoco",
    takeaway:
      "Check the cap, press it flat onto the rim and insert the straw through the centre.",
    excerpt:
      "A quick three-step guide to opening your VivaCoco tender coconut cleanly with no knife required.",
    heroImageSrc: "/dew.webp",
    heroImageAlt: "Trimmed VivaCoco tender coconut ready for cap placement",
    isSampleDraft: true,
    introduction:
      "First-time hosts often ask whether they need a coconut knife or bottle opener before serving VivaCoco. You do not need any blades or tools at all. Every VivaCoco tender coconut arrives pre-trimmed for our green cap and straw sequence so anyone can open and serve in seconds.",
    subsections: [
      {
        id: "check-the-cap",
        heading: "1. Check the fitted opening",
        paragraphs: [
          "Take your chilled VivaCoco out of the fridge and place it upright on a flat counter or tray. If the green cap is already seated neatly over the trimmed crown, you can skip straight to inserting the straw.",
          "If the cap shifted slightly during chilling or transport, lift it gently, inspect the clean opening in the top of the shell and set the cap back over the centre before pressing it down.",
        ],
      },
      {
        id: "press-until-flat",
        heading: "2. Press the green cap gently until flat",
        paragraphs: [
          "Align the short green stem underneath the cap directly with the prepared opening in the coconut crown. Apply steady, downward pressure with your thumb or palm until the wide green disc sits flush against the rim.",
          "Avoid twisting or forcing the cap sideways. The stem is shaped to drop cleanly into the opening while the disc rests smoothly on top, keeping the opening covered and tidy between sips.",
        ],
      },
      {
        id: "slide-in-straw",
        heading: "3. Slide in the straw and enjoy chilled",
        paragraphs: [
          "Hold the coconut steady with one hand and guide the green straw straight down through the centre hole of the cap. The cap stays securely in place as the straw passes through, ready for immediate sipping.",
          "Enjoy the coconut fresh while chilled, straight from its shell. If you want to preview the cap fit and straw motion from any angle before hosting, try the interactive 3D guide on our How to Open page.",
        ],
      },
    ],
    ctaLabel: "Try the 3D opening guide",
    ctaHref: "/how-to-open",
    relatedSlugs: ["palm-to-shell", "serving-ideas"],
  },
  {
    id: "post-wedding-coconut-count",
    slug: "wedding-coconut-count",
    title: "How Many Coconuts Do You Need for a Wedding?",
    takeaway:
      "Use a worked guest-count calculation to estimate tender coconuts for your celebration.",
    excerpt:
      "A practical way to estimate coconut quantities from guest count and serving moments without over-ordering.",
    heroImageSrc: "/tray.webp",
    heroImageAlt: "VivaCoco tender coconuts served on a tray for a garden celebration",
    isSampleDraft: true,
    introduction:
      "Chilled tender coconuts make a memorable welcome drink for morning muhurthams, garden receptions and family celebrations. Because fresh coconuts take space in chillers and ice tubs, estimating the right count early helps your catering team plan storage smoothly and keeps every shell cold when guests arrive.",
    subsections: [
      {
        id: "start-with-guests",
        heading: "1. Start with confirmed attendance for the serving window",
        paragraphs: [
          "Begin with the number of guests expected during the specific session when you plan to pass coconuts—such as the pre-ceremony welcome hour or an afternoon lawn gathering—rather than the total wedding invitation list.",
          "When VivaCoco is the primary refreshment outdoors, one coconut per guest is the cleanest baseline. If servers are also pouring tea, coffee or juices at the same counter, 0.75 to 1 serving per guest usually covers everyone comfortably without leaving surplus crates unchilled.",
        ],
      },
      {
        id: "worked-example",
        heading: "2. Worked example for 160 guests",
        paragraphs: [
          "Suppose you are expecting 160 guests at an outdoor morning celebration and want a light buffer of 1.1 servings per guest for family, photography crew and second requests. Multiply 160 × 1.1 to get 176 tender coconuts. Rounding up to 180 leaves four extra shells for unexpected arrivals.",
          "Our bulk planner includes an optional guest estimator that runs this exact math—guests multiplied by servings per guest, rounded up—and lets you apply the result only when you explicitly click Apply, so your manual edits are never overwritten.",
        ],
      },
      {
        id: "plan-chilling-and-date",
        heading: "3. Confirm event date, city and chilling plan",
        paragraphs: [
          "Check with your venue or caterer on cold-box or ice-bath space the evening before the event. Tender coconuts taste best served cold, and trimmed shells with the green cap open in seconds right off the tray.",
          "Once your estimate feels right, open the Event bulk planner with your date, city and quantity so our team can confirm availability and pricing.",
        ],
      },
    ],
    ctaLabel: "Open the event bulk planner",
    ctaHref: "/product/bulk?purpose=Event",
    relatedSlugs: ["serving-ideas", "cafe-supply"],
  },
  {
    id: "post-cafe-supply",
    slug: "cafe-supply",
    title: "Planning Coconut Deliveries for a Café",
    takeaway:
      "Estimate coconuts per delivery and choose a cadence that fits chilled storage.",
    excerpt:
      "How cafés, bakeries and poolside bars size recurring tender coconut deliveries—Once, Daily, Weekly or Monthly.",
    heroImageSrc: "/hotel.webp",
    heroImageAlt: "Two chilled tender coconuts served at a poolside café bar",
    isSampleDraft: true,
    introduction:
      "Adding whole tender coconuts to a café, brunch or poolside menu gives guests a fresh, 100% natural option straight from the shell. The operational challenge for hospitality kitchens is balancing menu demand against limited under-counter fridge space and avoiding knife prep during peak hours.",
    subsections: [
      {
        id: "estimate-daily-volume",
        heading: "1. Size each delivery around cold-room shelf space",
        paragraphs: [
          "Measure the fridge or cold-drawer space available specifically for whole chilled coconuts before picking an order size. Unlike stacked cans, whole shells need steady upright or tray space so they stay chilled evenly from core to rind.",
          "Start by checking how many cold beverages you expect to pour across two or three days. A neighbourhood café or hotel pool deck might begin with 25 or 50 coconuts per delivery and adjust upward once weekend vs. weekday pull-through becomes clear.",
        ],
      },
      {
        id: "pick-cadence",
        heading: "2. Choose Once, Daily, Weekly or Monthly",
        paragraphs: [
          "In the VivaCoco bulk planner for Café / hotel and Retail / distribution, the quantity you enter always refers to coconuts per delivery. Choosing Daily or Weekly cadence keeps stock rotating fresh without crowding prep chillers.",
          "Running a weekend brunch feature or hotel retreat? Start with a Once delivery to test guest response, then transition to Weekly or Monthly scheduling once your bar team settles into a rhythm.",
        ],
      },
      {
        id: "speed-up-bar-prep",
        heading: "3. Faster counter service with no knives",
        paragraphs: [
          "Because VivaCoco trims the crown in advance, baristas and servers never need a cleaver behind the espresso bar or poolside kiosk. Simply pull a chilled shell from the cooler, press the green cap flat onto the rim and slide in the straw.",
          "Ready to plan hospitality supply? Share your business name, city, quantity per delivery and frequency through the bulk planner to request a callback or start a WhatsApp review.",
        ],
      },
    ],
    ctaLabel: "Plan café or hotel supply",
    ctaHref: "/product/bulk?purpose=Caf%C3%A9+or+hotel",
    relatedSlugs: ["wedding-coconut-count", "serving-ideas"],
  },
  {
    id: "post-serving-ideas",
    slug: "serving-ideas",
    title: "Three Ways to Serve Tender Coconut",
    takeaway:
      "Presentation ideas for quiet breakfasts, poolside counters and festive trays.",
    excerpt:
      "Simple chilled presentation ideas for home tables, hospitality bars and wedding receptions.",
    heroImageSrc: "/home.webp",
    heroImageAlt: "Fresh VivaCoco tender coconut served alongside breakfast",
    isSampleDraft: true,
    introduction:
      "A trimmed tender coconut brings its own natural colour and texture to the table, whether you are setting breakfast for two or welcoming a courtyard full of guests. With the VivaCoco green cap and straw, serving stays clean and relaxed across every setting without glassware or kitchen knife work.",
    subsections: [
      {
        id: "slow-mornings-home",
        heading: "1. Slow mornings at home",
        paragraphs: [
          "Place a couple of VivaCoco coconuts in the refrigerator the night before so they come to the morning table cold and crisp. Pair them beside fresh fruit, toast or warm breakfast plates on a small linen napkin or coaster.",
          "Press the green cap flat onto the trimmed opening and slide the straw through the centre hole right at the table. Every member of the family can enjoy fresh coconut water in its natural shell with zero kitchen cleanup afterward.",
        ],
      },
      {
        id: "poolside-and-cafe",
        heading: "2. Poolside bars and café counters",
        paragraphs: [
          "Nestle chilled VivaCoco shells into a shallow bed of crushed ice behind the counter so guests spot the clean trimmed crown and VivaCoco palm mark as soon as they walk up. When an order comes in, service takes only a few seconds.",
          "Because the green cap covers the trimmed rim neatly around the straw, guests can carry their coconut comfortably to poolside loungers, garden benches or sunlit patio tables without worrying about splashes.",
        ],
      },
      {
        id: "reception-tray-toast",
        heading: "3. Celebrations and welcome trays",
        paragraphs: [
          "For weddings, engagements and outdoor family lunches, arrange chilled coconuts in balanced rows on wide wooden or brass serving trays. Pre-fit the green caps in the prep area just before service, then hand each guest a shell with a straw.",
          "A tray of VivaCoco coconuts creates an immediate sense of occasion in natural daylight while giving guests a 100% natural, refreshing drink straight from the shell.",
        ],
      },
    ],
    ctaLabel: "Order for your table",
    ctaHref: "/product",
    relatedSlugs: ["open-your-coconut", "wedding-coconut-count"],
  },
] as const;

export const BLOG_BY_SLUG = new Map<string, BlogArticle>(
  BLOG_ARTICLES.map((post) => [post.slug, post]),
);

export function getArticleWordCount(article: BlogArticle): number {
  const text = [
    article.title,
    article.introduction,
    ...article.subsections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ].join(" ");
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function getArticleReadingMinutes(article: BlogArticle): number {
  return Math.max(1, Math.ceil(getArticleWordCount(article) / 200));
}
