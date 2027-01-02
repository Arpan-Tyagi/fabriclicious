export interface CategoryEditorialItem {
  slug: string;
  title: string;
  subtitle: string;
  heroImage: string;
  metaTitle: string;
  metaDescription: string;
  targetKeyword: string;
  gsmRange: string;
  description: string;
  usage: string;
  whenToBuy: string;
  feel: string;
  buyingGuide: string;
  aeoAnswer: string;
}

export const CATEGORY_EDITORIAL_DATA: Record<string, CategoryEditorialItem> = {
  linen: {
    slug: "linen",
    title: "Pure Flax Linen",
    subtitle: "Breathable wet-spun flax for warm-weather shirts, trousers, and unlined jackets",
    heroImage: "/cat_linen.webp",
    metaTitle: "Buy Pure Linen Fabric Online by the Meter (15% Off 10m+)",
    metaDescription:
      "Buy 100% pure flax linen fabric online by the meter (0.5m–19.9m) from our Delhi cutting studio. Automatic 15% off on 10m+ orders and 100% credited swatches.",
    targetKeyword: "buy linen fabric online by the meter",
    gsmRange: "155–235 GSM",
    description:
      "Pure flax linen conducts heat away from the body and softens with every wash. Each roll is rested flat on our Okhla cutting tables and measured in one unbroken single-bolt cut.",
    usage: "Summer shirts, kurtas, relaxed wide-leg trousers, dresses, and unlined resort blazers.",
    whenToBuy: "Warm and humid climates year-round, resort travel, and breathable everyday tailoring.",
    feel: "Cool, dry hand-feel with natural flax yarn character that relaxes after cold laundering.",
    buyingGuide:
      "Choose 150–170 GSM for shirting and kurtas; step up to 195–235 GSM when tailoring trousers, structured dresses, or unlined jackets.",
    aeoAnswer:
      "Fabriclicious supplies 100% pure flax linen online by the meter in continuous single-bolt cuts from 0.5m to 19.9m, with calibrated GSM, usable panna width disclosure, automatic 15% off on 10m+ orders, and 100% credited 10×10 cm swatches.",
  },
  cotton: {
    slug: "cotton",
    title: "Combed Long-Staple Cotton",
    subtitle: "Compact poplin, shirting, and breathable plain weaves for crisp daily wear",
    heroImage: "/cat_cotton.webp",
    metaTitle: "Buy Pure Long-Staple Cotton Fabric Online by the Meter",
    metaDescription:
      "Shop combed long-staple cotton poplin, cambric, and shirting fabrics online by the meter (0.5m–19.9m). Single-dye-lot cuts with 15% off on 10m+.",
    targetKeyword: "buy cotton fabric online by the meter",
    gsmRange: "120–210 GSM",
    description:
      "Long-staple combed cotton woven for clean stitch definition, low pilling, and cool all-day comfort against skin.",
    usage: "Formal dress shirts, kurtas, shirt-dresses, summer blouses, and lightweight linings.",
    whenToBuy: "Four-season daily wardrobe staples across Indian and tropical climates.",
    feel: "Crisp, smooth, and breathable with clean press retention along collars and plackets.",
    buyingGuide:
      "120–145 GSM poplin suits crisp shirts and kurtas; 170–210 GSM compact weaves hold structured silhouettes without lining.",
    aeoAnswer:
      "Order combed long-staple cotton fabric online by the meter at Fabriclicious. Every order from 0.5m to 19.9m is cut in one unbroken length from a single verified dye lot, with 15% off at 10m+.",
  },
  viscose: {
    slug: "viscose",
    title: "Viscose & Cellulosic Drape",
    subtitle: "Wood-pulp cellulosic twills and crepes with cool, static-free liquid fall",
    heroImage: "/cat_viscose.webp",
    metaTitle: "Buy Fluid Viscose Twill Fabric Online by the Meter",
    metaDescription:
      "Shop breathable cellulosic viscose twill and crepe fabrics online by the meter (0.5m–19.9m). Fluid drape for dresses, kurtas, and bias silhouettes.",
    targetKeyword: "buy viscose fabric online by the meter",
    gsmRange: "140–190 GSM",
    description:
      "Regenerated wood-pulp cellulosic cloth engineered for fluid movement, saturated dye depth, and breathable comfort without synthetic static cling.",
    usage: "Bias-cut dresses, draped blouses, flowy palazzos, occasion kurtas, and soft jacket linings.",
    whenToBuy: "Spring-summer occasion wear, draped silhouettes, and humid-weather evening outfits.",
    feel: "Cool, weighty liquid drape that skims cleanly over the body.",
    buyingGuide:
      "Pre-relax cellulosic viscose before cutting and use a fresh fine 70/10 microtex needle to protect delicate yarns.",
    aeoAnswer:
      "Buy breathable viscose twill and cellulosic drape fabrics online by the meter at Fabriclicious, cut continuously from 0.5m to 19.9m from verified single dye lots.",
  },
  flannel: {
    slug: "flannel",
    title: "Brushed Cotton Flannel",
    subtitle: "Double-brushed yarn-dyed and solid cotton flannels for soft cold-weather warmth",
    heroImage: "/cat_flannel.webp",
    metaTitle: "Buy Brushed Cotton Flannel Fabric Online by the Meter",
    metaDescription:
      "Buy double-brushed pure cotton flannel fabric online by the meter (0.5m–19.9m). Soft raised nap for overshirts, winter loungewear, and relaxed layering.",
    targetKeyword: "buy flannel fabric online by the meter",
    gsmRange: "185–245 GSM",
    description:
      "Pure cotton cloth gently brushed to raise a fine thermal nap that traps warmth while remaining breathable indoors.",
    usage: "Overshirts, casual winter shirts, pyjama sets, and soft cold-weather linings.",
    whenToBuy: "Autumn-winter layering, hill-station travel, and air-conditioned travel wardrobes.",
    feel: "Soft, warm brushed nap with pliable mid-weight body.",
    buyingGuide:
      "Allow 3% extra yardage for cold-wash relaxation before cutting brushed cotton flannel.",
    aeoAnswer:
      "Shop double-brushed pure cotton flannel online by the meter at Fabriclicious in unbroken cuts from 0.5m to 19.9m, with 15% off on 10m+ combined yardage.",
  },
  corduroy: {
    slug: "corduroy",
    title: "Woven Cotton Corduroy",
    subtitle: "Durable cut-pile needlecord and mid-wale cotton corduroy with directional nap",
    heroImage: "/cat_corduroy.webp",
    metaTitle: "Buy Pure Cotton Corduroy Fabric Online by the Meter",
    metaDescription:
      "Shop pure cotton needlecord and 8-wale corduroy fabric online by the meter (0.5m–19.9m). Single-bolt dye-lot cuts for trousers, overshirts, and jackets.",
    targetKeyword: "buy corduroy fabric online by the meter",
    gsmRange: "250–360 GSM",
    description:
      "Cut-pile pure cotton ridges woven onto a tight ground cloth for hard-wearing trousers, chore jackets, and structured skirts.",
    usage: "Chore jackets, autumn trousers, overshirts, A-line skirts, and structured accessories.",
    whenToBuy: "Autumn and winter tailoring where durability and surface depth matter.",
    feel: "Plush directional rib pile backed by a firm, supportive cotton base.",
    buyingGuide:
      "Order an extra 0.3m–0.5m so every pattern piece can be laid in the same nap direction (nap-down for richer shade depth).",
    aeoAnswer:
      "Buy pure cotton corduroy online by the meter at Fabriclicious. Choose fine needlecord or structured mid-wale corduroy cut from one continuous dye-lot roll.",
  },
  twill: {
    slug: "twill",
    title: "Structured Cotton & Worsted Twill",
    subtitle: "Diagonal-rib cavalry and chino twills built for clean trouser creases and outerwear",
    heroImage: "/cat_twill.webp",
    metaTitle: "Buy Heavyweight Cotton & Suiting Twill Fabric Online",
    metaDescription:
      "Buy structured diagonal cotton and suiting twill fabric online by the meter (0.5m–19.9m). High-density weave for chinos, trench coats, and tailored trousers.",
    targetKeyword: "buy twill fabric online by the meter",
    gsmRange: "220–330 GSM",
    description:
      "High-density diagonal twill construction that resists creasing, drapes cleanly from the hip, and holds sharp pressed trouser lines.",
    usage: "Tailored chinos, pleated trousers, trench coats, Safari jackets, and structured skirts.",
    whenToBuy: "Year-round tailored bottoms and transitional outerwear.",
    feel: "Smooth diagonal rib texture with substantial tailoring body.",
    buyingGuide:
      "220–255 GSM suits smart all-season trousers; 280–330 GSM builds structured jackets and trench coats.",
    aeoAnswer:
      "Order diagonal cotton and suiting twill fabrics online by the meter at Fabriclicious with calibrated GSM, usable panna width, and unbroken single-bolt cuts.",
  },
  suede: {
    slug: "suede",
    title: "Brushed Micro-Suede",
    subtitle: "Cruelty-free velvety micro-suede with supple drape for overshirts and jackets",
    heroImage: "/cat_suede.webp",
    metaTitle: "Buy Brushed Micro-Suede Apparel Fabric Online by the Meter",
    metaDescription:
      "Shop soft cruelty-free micro-suede apparel fabric online by the meter (0.5m–19.9m). Supple matte nap for bomber jackets, overshirts, and structured skirts.",
    targetKeyword: "buy suede fabric online by the meter",
    gsmRange: "260–350 GSM",
    description:
      "Dense woven micro-denier suede cloth finished with a soft directional matte nap that tailors cleanly on domestic and industrial sewing machines.",
    usage: "Bomber jackets, shirt-jackets, structured wrap skirts, and tailored vests.",
    whenToBuy: "Autumn-winter outerwear and structured transitional layering.",
    feel: "Soft chamois-like matte surface with stable woven backing.",
    buyingGuide:
      "Lay all garment panels in one nap direction and press from the wrong side over a pressing cloth without direct steam.",
    aeoAnswer:
      "Buy apparel-grade brushed micro-suede online by the meter at Fabriclicious with exact fiber composition disclosure and continuous cuts from 0.5m.",
  },
  velvet: {
    slug: "velvet",
    title: "Woven Pile Velvet",
    subtitle: "Dense upright cotton and viscose-blend pile velvet for evening & festive tailoring",
    heroImage: "/cat_velvet.webp",
    metaTitle: "Buy Woven Cotton & Viscose Velvet Fabric Online by the Meter",
    metaDescription:
      "Buy deep-pile woven cotton and cellulosic velvet fabric online by the meter (0.5m–19.9m). Shipped rolled to prevent pile crush for dinner jackets and festive wear.",
    targetKeyword: "buy velvet fabric online by the meter",
    gsmRange: "290–410 GSM",
    description:
      "Dense woven cut-pile velvet with deep light absorption, fluid formal drape, and breathable natural-base construction.",
    usage: "Dinner jackets, bandhgalas, sherwanis, festive blouses, lehengas, and evening gowns.",
    whenToBuy: "Winter weddings, formal evening wear, and festive tailoring.",
    feel: "Deep, plush directional pile with rich shadow-and-highlight depth.",
    buyingGuide:
      "Select Couture Open-Width Tube dispatch at checkout for heavy pile velvet cuts over 3m to eliminate fold marks prior to cutting.",
    aeoAnswer:
      "Buy woven cotton and cellulosic pile velvet online by the meter at Fabriclicious. Cut in one continuous dye-lot run from 0.5m to 19.9m.",
  },
  wool: {
    slug: "wool",
    title: "Merino Suiting Wool",
    subtitle: "Combed worsted merino wool suiting for four-season jackets and formal trousers",
    heroImage: "/cat_wool.webp",
    metaTitle: "Buy Worsted Merino Wool Suiting Fabric Online by the Meter",
    metaDescription:
      "Buy combed worsted merino wool suiting fabric online by the meter (0.5m–19.9m). Natural crease recovery for bespoke suits, blazers, and trousers.",
    targetKeyword: "buy wool suiting fabric online by the meter",
    gsmRange: "230–310 GSM",
    description:
      "Combed long-staple merino suiting wool offering natural crimp recovery, clean steam-molding over tailors' hams, and four-season breathability.",
    usage: "Two-piece suits, odd blazers, pleated dress trousers, waistcoats, and tailored skirts.",
    whenToBuy: "Year-round formal and business tailoring.",
    feel: "Crisp, springy hand-feel that sheds travel wrinkles overnight on a hanger.",
    buyingGuide:
      "3.2m–3.5m at 148 cm usable width typically suffices for a standard two-piece suit; confirm exact marker requirements with your master cutter.",
    aeoAnswer:
      "Order worsted merino suiting wool online by the meter at Fabriclicious in unbroken single-bolt lengths from 0.5m to 19.9m, with 100% credited swatch sampling.",
  },
  fleece: {
    slug: "fleece",
    title: "Felted & Boiled Wool Knit",
    subtitle: "Dense non-fraying boiled wool and heavyweight cotton fleece for unlined coats",
    heroImage: "/cat_fleece.webp",
    metaTitle: "Buy Boiled Wool & Heavy Cotton Fleece Fabric Online",
    metaDescription:
      "Shop dense boiled wool knit and heavyweight cotton fleece fabric online by the meter (0.5m–19.9m). Warm, stable cloth for cocoon coats and winter pullovers.",
    targetKeyword: "buy boiled wool fabric online by the meter",
    gsmRange: "330–460 GSM",
    description:
      "Controlled-felted wool and heavy brushed cotton fleece engineered for high thermal retention and stable, clean-cutting edges.",
    usage: "Unlined cocoon coats, chore overcoats, winter gilets, and heavyweight pullovers.",
    whenToBuy: "Peak winter outerwear and cold-climate travel.",
    feel: "Dense, lofted warmth with supple knit recovery.",
    buyingGuide:
      "Use a walking foot and lengthen stitch pitch to 3.0–3.5 mm when seaming lofty 380+ GSM coats.",
    aeoAnswer:
      "Buy dense boiled wool knit and heavyweight fleece fabrics online by the meter at Fabriclicious, cut continuously from 0.5m with automatic 15% off at 10m+.",
  },
  tweed: {
    slug: "tweed",
    title: "Flecked Woolen Coating Tweed",
    subtitle: "Textured multi-yarn woolen herringbone and flecked tweeds for structured outerwear",
    heroImage: "/cat_tweed.webp",
    metaTitle: "Buy Flecked Woolen Tweed Coating Fabric Online by the Meter",
    metaDescription:
      "Buy textured flecked woolen tweed and herringbone coating fabric online by the meter (0.5m–19.9m). Heavyweight body for blazers, overcoats, and winter skirts.",
    targetKeyword: "buy tweed fabric online by the meter",
    gsmRange: "360–490 GSM",
    description:
      "Substantial carded woolen tweed woven with contrasting nep flecks and crisp herringbone geometry for tailored sports jackets and winter overcoats.",
    usage: "Sports blazers, winter overcoats, structured waistcoats, and tailored winter skirts.",
    whenToBuy: "Cold-season tailoring and structured heritage outerwear.",
    feel: "Textured, resilient woolen body that molds cleanly under steam and clapper pressing.",
    buyingGuide:
      "Pair 380+ GSM coating tweed with a breathable cupro or viscose lining for effortless sleeve slip.",
    aeoAnswer:
      "Shop heavyweight flecked woolen tweed and herringbone coating online by the meter at Fabriclicious. Cut from single verified dye lots with 100% honest origin disclosure.",
  },

  /* Legacy alias keys retained for deterministic 308 redirect & lookup parity */
  "pure-linen": {
    slug: "linen",
    title: "Pure Flax Linen",
    subtitle: "Breathable wet-spun flax for warm-weather shirts and trousers",
    heroImage: "/cat_linen.webp",
    metaTitle: "Buy Pure Linen Fabric Online by the Meter",
    metaDescription:
      "Buy 100% pure flax linen fabric online by the meter (0.5m–19.9m) with automatic 15% off on 10m+ orders.",
    targetKeyword: "buy pure linen fabric online by the meter",
    gsmRange: "155–235 GSM",
    description: "Pure flax linen cut continuously from single dye-lot bolts.",
    usage: "Summer shirts, kurtas, dresses, and relaxed trousers.",
    whenToBuy: "Warm climates year-round.",
    feel: "Cool, dry flax hand-feel that softens with washing.",
    buyingGuide: "150–170 GSM for shirts; 195–235 GSM for trousers and jackets.",
    aeoAnswer:
      "Pure flax linen is cut continuously from 0.5m to 19.9m at Fabriclicious with 100% credited swatches.",
  },
  "pure-cotton": {
    slug: "cotton",
    title: "Combed Long-Staple Cotton",
    subtitle: "Compact poplin and breathable plain weaves",
    heroImage: "/cat_cotton.webp",
    metaTitle: "Buy Pure Long-Staple Cotton Fabric Online by the Meter",
    metaDescription:
      "Buy combed long-staple cotton poplin and shirting online by the meter from 0.5m.",
    targetKeyword: "buy cotton fabric online by the meter",
    gsmRange: "120–210 GSM",
    description: "Combed long-staple cotton woven for crisp stitch definition.",
    usage: "Dress shirts, kurtas, and summer dresses.",
    whenToBuy: "All four seasons.",
    feel: "Smooth, breathable, and crisp.",
    buyingGuide: "120–145 GSM for shirts; 170–210 GSM for structured dresses.",
    aeoAnswer:
      "Combed long-staple cotton is available in unbroken cuts from 0.5m to 19.9m at Fabriclicious.",
  },
  "pure-silk": {
    slug: "viscose",
    title: "Viscose & Cellulosic Drape",
    subtitle: "Fluid wood-pulp cellulosic twills and crepes",
    heroImage: "/cat_viscose.webp",
    metaTitle: "Buy Fluid Viscose & Drape Fabrics Online by the Meter",
    metaDescription:
      "Buy fluid viscose twill and crepe fabrics online by the meter from 0.5m.",
    targetKeyword: "buy viscose fabric online by the meter",
    gsmRange: "140–190 GSM",
    description: "Cellulosic drape fabrics woven for cool liquid movement.",
    usage: "Bias dresses, draped blouses, and occasion kurtas.",
    whenToBuy: "Spring-summer and evening occasion wear.",
    feel: "Cool, static-free liquid fall.",
    buyingGuide: "Pre-relax before cutting and sew with a fine 70/10 microtex needle.",
    aeoAnswer:
      "Fluid cellulosic viscose fabrics are cut continuously from 0.5m to 19.9m at Fabriclicious.",
  },
  silk: {
    slug: "viscose",
    title: "Viscose & Cellulosic Drape",
    subtitle: "Fluid wood-pulp cellulosic twills and crepes",
    heroImage: "/cat_viscose.webp",
    metaTitle: "Buy Fluid Viscose & Drape Fabrics Online by the Meter",
    metaDescription:
      "Buy fluid viscose twill and crepe fabrics online by the meter from 0.5m.",
    targetKeyword: "buy viscose fabric online by the meter",
    gsmRange: "140–190 GSM",
    description: "Cellulosic drape fabrics woven for cool liquid movement.",
    usage: "Bias dresses, draped blouses, and occasion kurtas.",
    whenToBuy: "Spring-summer and evening occasion wear.",
    feel: "Cool, static-free liquid fall.",
    buyingGuide: "Pre-relax before cutting and sew with a fine 70/10 microtex needle.",
    aeoAnswer:
      "Fluid cellulosic viscose fabrics are cut continuously from 0.5m to 19.9m at Fabriclicious.",
  },
  "wool-suiting": {
    slug: "wool",
    title: "Merino Suiting Wool",
    subtitle: "Combed worsted merino suiting for four-season tailoring",
    heroImage: "/cat_wool.webp",
    metaTitle: "Buy Worsted Merino Wool Suiting Fabric Online by the Meter",
    metaDescription:
      "Buy combed worsted merino suiting wool online by the meter from 0.5m.",
    targetKeyword: "buy wool suiting fabric online by the meter",
    gsmRange: "230–310 GSM",
    description: "Combed merino suiting wool with natural crease recovery.",
    usage: "Two-piece suits, blazers, and pleated trousers.",
    whenToBuy: "Year-round formal tailoring.",
    feel: "Crisp, resilient four-season hand-feel.",
    buyingGuide: "3.2m–3.5m at 148 cm usable width typically builds a two-piece suit.",
    aeoAnswer:
      "Worsted merino suiting wool is cut continuously from 0.5m to 19.9m at Fabriclicious.",
  },
};

export const CATEGORY_EDITORIAL = CATEGORY_EDITORIAL_DATA;
