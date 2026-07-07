/**
 * Seed the database with an admin user, site settings and rich sample posts.
 * Run from the project root:  node scripts/seed.js
 */
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Minimal .env.local loader (no dotenv dependency needed)
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const { MONGODB_URI } = process.env;
if (!MONGODB_URI) {
  console.error("MONGODB_URI missing — create .env.local first.");
  process.exit(1);
}

const postSchema = new mongoose.Schema(
  {
    uid: String,
    creator: String,
    title: String,
    content: String,
    contentSnippet: String,
    thumbnail: String,
    views: Number,
    categories: [String],
    isoDate: String,
    src: String,
    featured: Boolean,
  },
  { timestamps: true }
);
const userSchema = new mongoose.Schema(
  { name: String, email: String, password: String, type: String },
  { timestamps: true }
);
const settingSchema = new mongoose.Schema(
  { key: String, navLinks: [{ title: String, category: String }], tagline: String },
  { timestamps: true }
);

const Post = mongoose.models.Post || mongoose.model("Post", postSchema);
const User = mongoose.models.User || mongoose.model("User", userSchema);
const Setting = mongoose.models.Setting || mongoose.model("Setting", settingSchema);

const img = (id) => `https://images.unsplash.com/${id}?w=1400&q=80&auto=format&fit=crop`;

function article({ lead, quote, points, closing, topic }) {
  return `
<p>${lead}</p>
<p>The development marks another inflection point for the ecosystem. Founders and operators who have watched the ${topic} space mature over the last five years say the momentum is unlike anything since the 2021 funding boom — but this time, they argue, the fundamentals are stronger, unit economics are healthier, and the capital chasing the sector is far more patient.</p>
<h2>Why it matters</h2>
<p>India's startup economy has quietly become the third largest in the world, and moves like this one ripple far beyond a single cap table. Analysts tracking the sector point to deepening domestic capital pools, a maturing exit environment, and a generation of second-time founders who are building with discipline from day one.</p>
<blockquote>${quote}</blockquote>
<h2>The bigger picture</h2>
<ul>
${points.map((p) => `  <li>${p}</li>`).join("\n")}
</ul>
<p>${closing}</p>
<p>For the wider ecosystem, the signal is clear: the next decade of Indian entrepreneurship will be written not by capital alone, but by the operators who can turn it into durable, compounding businesses. Entrepreneurs Woods will continue tracking this story as it develops.</p>`;
}

const POSTS = [
  {
    title: "Bengaluru AI Startup Sarvam Raises $180 Mn to Build India's Sovereign LLM Stack",
    categories: ["AI", "Funding", "Startups"],
    thumbnail: img("photo-1677442136019-21780ecad995"),
    featured: true,
    views: 4210,
    snippet:
      "The Series C round, led by a consortium of domestic and global investors, is the largest ever for an Indian AI company and signals a decisive bet on sovereign foundation models built for Indic languages.",
    content: article({
      topic: "AI",
      lead: "Bengaluru-based Sarvam AI has closed a $180 Mn Series C round to scale its family of foundation models trained on Indic languages, making it the best-funded AI startup in the country and a flagbearer for India's sovereign AI ambitions.",
      quote: "“We are not building a cheaper copy of Silicon Valley's models — we are building models that understand a billion people the Valley has never optimised for,” the founding team said in a statement.",
      points: [
        "The round values the company at just over $1.1 Bn, minting India's newest AI unicorn.",
        "Capital will fund a 4,000-GPU training cluster and a 200-person applied research team.",
        "Enterprise revenue reportedly grew 6x year-on-year, driven by BFSI and government deployments.",
        "The startup plans to open-source its smallest model family to seed the developer ecosystem.",
      ],
      closing: "The raise lands amid a global race for AI sovereignty, with governments increasingly treating foundation models as strategic infrastructure. India's IndiaAI Mission has earmarked significant compute subsidies, and Sarvam is expected to be among its largest beneficiaries.",
    }),
  },
  {
    title: "Fintech Major Razorpay Crosses $150 Bn in Annualised TPV, Eyes 2027 IPO",
    categories: ["Fintech", "Business"],
    thumbnail: img("photo-1556742049-0cfed4f6a45d"),
    views: 3890,
    snippet:
      "The payments giant says profitability across all business lines is now within sight as it completes its reverse flip to India and prepares for a domestic listing.",
    content: article({
      topic: "fintech",
      lead: "Razorpay has crossed $150 Bn in annualised total payment volume, a milestone that cements its position as the largest full-stack payments company in India and sets the stage for one of the most anticipated fintech IPOs of 2027.",
      quote: "“Payments was the wedge. The next five years belong to the businesses we build on top of the rails,” a senior executive told reporters.",
      points: [
        "TPV grew 45% year-on-year, with offline payments the fastest-growing segment.",
        "The company completed its redomicile from the US to India ahead of listing plans.",
        "Its neobanking arm RazorpayX now serves over 60,000 businesses.",
        "Lending and cross-border products are expected to drive the next leg of growth.",
      ],
      closing: "Bankers familiar with the matter suggest the IPO could value the company north of $12 Bn, which would make it the largest fintech listing on Indian exchanges to date.",
    }),
  },
  {
    title: "Quick Commerce Wars Heat Up as Zepto Pushes Into 75 New Cities",
    categories: ["E-Commerce", "Startups", "Business"],
    thumbnail: img("photo-1526367790999-0150786686a2"),
    views: 3140,
    snippet:
      "Fresh off a mega-round, the quick-commerce player is taking its 10-minute delivery playbook deep into tier-2 and tier-3 India, betting that convenience is not a metro-only phenomenon.",
    content: article({
      topic: "quick commerce",
      lead: "Zepto has kicked off its most aggressive expansion yet, announcing plans to launch dark stores across 75 new cities in the next twelve months as the quick-commerce land grab moves beyond India's top-8 metros.",
      quote: "“Everyone said quick commerce ends at the metro city limits. Tier-2 India is proving that thesis spectacularly wrong,” said one consumer-tech investor.",
      points: [
        "The company plans to add 1,200 new dark stores, nearly doubling its network.",
        "Average order values in pilot tier-2 cities are reportedly within 15% of metro AOVs.",
        "Rivals Blinkit and Instamart are racing to match the expansion city-for-city.",
        "Analysts estimate the category will exceed $12 Bn in GMV by 2027.",
      ],
      closing: "The expansion will test whether the brutal economics of 10-minute delivery can work in smaller markets, where density is lower but real estate and labour costs fall dramatically.",
    }),
  },
  {
    title: "Inside India's Deeptech Renaissance: 40 Space Startups Raised Capital This Year",
    categories: ["Technology", "Ecosystem", "Funding"],
    thumbnail: img("photo-1446776811953-b23d57bd21aa"),
    views: 2870,
    snippet:
      "From satellite constellations to orbital refuelling, Indian space startups are attracting serious institutional capital for the first time — and ISRO's commercial pivot is the catalyst.",
    content: article({
      topic: "spacetech",
      lead: "Indian space startups have raised capital at a record clip this year, with 40 companies closing rounds — a figure that would have been unthinkable before the sector was opened to private players in 2020.",
      quote: "“ISRO gave India credibility in space. This generation of founders is converting that credibility into commerce,” a deeptech fund partner observed.",
      points: [
        "Skyroot and Agnikul are preparing back-to-back commercial launches next quarter.",
        "Earth-observation startups are signing multi-year contracts with agriculture and insurance majors.",
        "The government's new FDI policy allows 100% foreign investment in satellite manufacturing.",
        "Deeptech now accounts for nearly 12% of all early-stage deal volume.",
      ],
      closing: "With launch costs falling and a proven talent pipeline flowing out of ISRO and the IITs, investors argue Indian spacetech is where private aerospace in the US was circa 2012 — on the edge of a steep commercial curve.",
    }),
  },
  {
    title: "SaaS Bellwether Zoho Crosses $2 Bn Revenue, Doubles Down on Rural R&D Centres",
    categories: ["Technology", "Business", "Startups"],
    thumbnail: img("photo-1522071820081-009f0129c71c"),
    views: 2650,
    snippet:
      "The bootstrapped software giant continues to defy Silicon Valley orthodoxy — no venture capital, no big-city offices, and now two billion dollars in annual revenue.",
    content: article({
      topic: "SaaS",
      lead: "Zoho Corporation has crossed $2 Bn in annual revenue, the company confirmed, extending one of the most remarkable bootstrapped growth stories in global software while running much of its R&D from villages in Tamil Nadu.",
      quote: "“Talent is everywhere; opportunity is not. Our job is to move the opportunity,” the company's leadership has long maintained.",
      points: [
        "Zoho now serves over 130 million users across 55 products.",
        "Its rural office network has grown to 40+ centres, employing engineers in their home districts.",
        "The company is investing heavily in its own AI stack, including homegrown LLMs.",
        "It remains 100% founder-owned, with zero external capital raised in 29 years.",
      ],
      closing: "Zoho's milestone arrives as venture-funded SaaS peers cut costs to chase profitability — a discipline the Chennai-headquartered firm never had to learn, because it never spent money it hadn't earned.",
    }),
  },
  {
    title: "Government Clears ₹10,000 Cr Deeptech Fund of Funds: What Founders Should Know",
    categories: ["Ecosystem", "Funding"],
    thumbnail: img("photo-1486406146926-c627a92ad1ab"),
    views: 2400,
    snippet:
      "The corpus will anchor early-stage deeptech funds over the next five years, with a mandate spanning semiconductors, biotech, climate and space. Here is how the money will actually flow.",
    content: article({
      topic: "policy",
      lead: "The Union Cabinet has approved a ₹10,000 Cr Fund of Funds dedicated to deeptech, a long-demanded intervention aimed at fixing the most persistent gap in India's startup capital stack: patient money for science-led businesses.",
      quote: "“Deeptech founders don't need more accelerators. They need capital that can wait seven years for an outcome — this fund is designed to be exactly that,” a senior official said.",
      points: [
        "The corpus will be deployed through SEBI-registered AIFs rather than direct investments.",
        "Focus sectors include semiconductors, quantum, biotech, climate tech and space.",
        "Fund managers with deep technical diligence capability will be prioritised.",
        "Disbursals are expected to begin within two quarters.",
      ],
      closing: "If executed well, ecosystem veterans say, the fund could do for deeptech what SIDBI's original Fund of Funds did for consumer internet a decade ago: crowd in private capital by absorbing the earliest, riskiest cheques.",
    }),
  },
  {
    title: "The Rise of the Solo Unicorn: How AI Is Rewriting Startup Team Sizes",
    categories: ["AI", "Startups", "Business"],
    thumbnail: img("photo-1485827404703-89b55fcc595e"),
    views: 2980,
    snippet:
      "Ten-person companies are hitting $50 Mn ARR. Founders say AI agents now do the work of entire departments — and the traditional startup org chart may never recover.",
    content: article({
      topic: "AI-native startups",
      lead: "A new breed of AI-native startups is achieving revenue milestones with headcounts that would have seemed impossible five years ago, forcing investors to rethink everything they believed about how companies scale.",
      quote: "“My marketing department is a cron job. My SDR team is an agent swarm. I employ eleven humans and every one of them is doing judgment work,” one founder said.",
      points: [
        "Several AI-first companies have crossed $10 Mn ARR with fewer than 15 employees.",
        "Revenue per employee at the leading firms now exceeds $2 Mn, versus $200K at traditional SaaS.",
        "VCs report term sheets increasingly price teams on leverage, not headcount growth plans.",
        "Hiring is shifting toward generalists who can orchestrate AI systems end-to-end.",
      ],
      closing: "The implications run deep — for office real estate, for entry-level tech hiring, and for the very idea that a startup's ambition can be measured by the size of its team page.",
    }),
  },
  {
    title: "Electric Dreams: Ather Energy Posts First Profitable Quarter as EV Adoption Surges",
    categories: ["Technology", "Business", "Climate"],
    thumbnail: img("photo-1593941707882-a5bba14938c7"),
    views: 2210,
    snippet:
      "The electric two-wheeler maker's milestone quarter suggests India's EV transition has crossed from early-adopter enthusiasm into mainstream economics.",
    content: article({
      topic: "electric mobility",
      lead: "Ather Energy has reported its first profitable quarter, a watershed for India's electric vehicle industry that arrives as EV two-wheelers cross 20% of new registrations in the country's top cities.",
      quote: "“Profitability was never in doubt — only the date. Scale, localisation and software revenue got us here,” the company said in its shareholder letter.",
      points: [
        "Gross margins improved 800 basis points on the back of full battery-pack localisation.",
        "Software subscriptions now contribute a meaningful share of recurring revenue.",
        "The company's fast-charging grid has crossed 3,500 points nationwide.",
        "Two new platforms are slated for launch in the coming fiscal year.",
      ],
      closing: "The result strengthens the case that Indian EV manufacturing can be a globally competitive, margin-positive business — not a subsidy-dependent experiment.",
    }),
  },
  {
    title: "From Kirana to Cloud: How ONDC Quietly Onboarded Two Million Sellers",
    categories: ["E-Commerce", "Ecosystem"],
    thumbnail: img("photo-1472851294608-062f824d29cc"),
    views: 1890,
    snippet:
      "The open network's seller base has doubled in a year, driven by regional-language onboarding and logistics costs falling to a third of marketplace rates.",
    content: article({
      topic: "digital commerce",
      lead: "The Open Network for Digital Commerce has crossed two million registered sellers, a scale milestone that suggests India's audacious experiment in unbundling e-commerce may finally be finding product-market fit.",
      quote: "“ONDC's bet was that commerce infrastructure should be a public good, like UPI. Two million sellers later, the bet looks a lot less crazy,” an ecosystem adviser noted.",
      points: [
        "Monthly transactions have grown 5x year-on-year, led by food, grocery and fashion.",
        "Regional-language seller onboarding cut activation drop-offs dramatically.",
        "Network logistics costs are now roughly one-third of comparable marketplace rates.",
        "Large retail chains have begun listing inventory alongside kirana stores.",
      ],
      closing: "Challenges remain — discovery, dispute resolution and buyer-side network effects among them — but the seller-side flywheel appears to be turning in earnest.",
    }),
  },
  {
    title: "Women-Led Startups Raised a Record $1.6 Bn — And It's Still Not Enough",
    categories: ["Ecosystem", "Funding", "Startups"],
    thumbnail: img("photo-1573164713988-8665fc963095"),
    views: 2050,
    snippet:
      "Funding for women-led ventures hit an all-time high this year, yet still represents under 10% of total venture flows. The founders changing that math share what's actually working.",
    content: article({
      topic: "inclusive entrepreneurship",
      lead: "Startups with at least one woman founder raised a record $1.6 Bn this year, the highest ever for the Indian ecosystem — a milestone that founders and funders alike describe as progress worth celebrating and a gap worth naming.",
      quote: "“The pipeline problem was always a myth. What changed is that more women are writing the cheques,” said a partner at an early-stage fund.",
      points: [
        "Women now make up 18% of active angel investors, double the share from 2020.",
        "Sectors led by women founders skew toward healthtech, D2C and edtech — but fintech is rising fast.",
        "Funds with women in investment committees back women-led startups at 2.5x the rate.",
        "Several state governments have launched dedicated seed schemes for women entrepreneurs.",
      ],
      closing: "The data suggests a structural shift is underway, driven less by pledges and more by a changing composition of who sits on the other side of the pitch table.",
    }),
  },
  {
    title: "Semiconductor Sunrise: Tata's Dholera Fab Begins Trial Production",
    categories: ["Technology", "Business", "Ecosystem"],
    thumbnail: img("photo-1518770660439-4636190af475"),
    views: 3320,
    snippet:
      "India's first commercial semiconductor fab has started trial runs ahead of schedule, marking the country's formal entry into the world's most strategically contested industry.",
    content: article({
      topic: "semiconductors",
      lead: "Tata Electronics has commenced trial production at its Dholera semiconductor fabrication plant, a moment decades in the making that puts India on the map of nations capable of commercial chip manufacturing.",
      quote: "“Every industrial power of the next fifty years will be a semiconductor power. Today India joined the queue — near the front of it,” a policy analyst remarked.",
      points: [
        "The fab will produce 28nm-class chips for automotive, power and consumer applications.",
        "Full commercial output is targeted within four quarters, with 50,000 wafer starts per month.",
        "An ecosystem of 90+ suppliers is being co-located in the Dholera special investment region.",
        "Two more fabs and five ATMP facilities are in various stages of approval nationwide.",
      ],
      closing: "The milestone validates the government's semiconductor mission incentives and hands Indian electronics startups something they have never had: a domestic supply chain to build on.",
    }),
  },
  {
    title: "Creator Economy 2.0: Why Indian VCs Are Betting on Micro-Entrepreneur Tools",
    categories: ["Startups", "Business", "Technology"],
    thumbnail: img("photo-1611162617213-7d7a39e9b1d7"),
    views: 1560,
    snippet:
      "The new wave isn't influencer marketplaces — it's software that turns creators into businesses: storefronts, communities, courses and credit, all stitched into one stack.",
    content: article({
      topic: "creator economy",
      lead: "Venture money is flowing back into India's creator economy, but the thesis has changed: investors are no longer funding attention — they are funding the tools that convert attention into owned, recurring revenue.",
      quote: "“The first wave monetised reach. The second wave monetises relationships. That's a fundamentally better business,” one consumer investor explained.",
      points: [
        "Creator-tools startups raised over $300 Mn across 45 deals this year.",
        "Cohort data shows community-led products retaining 3x better than ad-led models.",
        "UPI-native micro-payments have made ₹99 digital products economically viable.",
        "Regional-language creators are the fastest-growing monetising segment.",
      ],
      closing: "With 100 million Indians now describing themselves as content creators, the infrastructure layer beneath them may prove a bigger market than the content itself.",
    }),
  },
  {
    title: "Healthtech's Quiet Consolidation: Eight Acquisitions in Ninety Days",
    categories: ["Startups", "Business"],
    thumbnail: img("photo-1576091160399-112ba8d25d1d"),
    views: 1340,
    snippet:
      "A wave of M&A is sweeping Indian healthtech as category leaders with fresh capital absorb sub-scale rivals. The consolidation, insiders say, is only beginning.",
    content: article({
      topic: "healthtech",
      lead: "Indian healthtech has seen eight acquisitions in the past ninety days, a consolidation wave that is redrawing the sector's map as well-capitalised leaders roll up niche players in diagnostics, pharmacy delivery and clinic software.",
      quote: "“Healthcare rewards scale and trust, and both take years to build. Buying them is suddenly cheaper than building them,” an investment banker tracking the deals said.",
      points: [
        "Deal values remain undisclosed but insiders peg the combined total near $400 Mn.",
        "Clinic-management software has emerged as the most contested acquisition target.",
        "Insurers are entering the fray, acquiring digital-health assets to control care journeys.",
        "Analysts expect the number of scaled healthtech platforms to halve within two years.",
      ],
      closing: "For founders of sub-scale ventures, the message from the market is blunt: reach category leadership, find a buyer, or find a niche too deep for the platforms to bother with.",
    }),
  },
  {
    title: "The Angel Tax Is Dead. Early-Stage Deal Flow Is Up 60%. Coincidence?",
    categories: ["Funding", "Ecosystem"],
    thumbnail: img("photo-1553729459-efe14ef6055d"),
    views: 1780,
    snippet:
      "A year after the abolition of the angel tax, seed-stage investing has roared back. Fund managers unpack how much credit the tax change actually deserves.",
    content: article({
      topic: "early-stage investing",
      lead: "Twelve months after the government scrapped the angel tax, early-stage deal volume has jumped 60% — and the ecosystem is debating how much of the boom flows from the policy change versus a broader risk-on shift.",
      quote: "“The angel tax never killed great deals. It killed marginal ones — the first cheques from first-time angels. Those are exactly the cheques that came roaring back,” a syndicate lead argued.",
      points: [
        "Seed and pre-seed rounds hit a three-year high in both count and value.",
        "First-time angel participation has grown 85% year-on-year on syndicate platforms.",
        "Domestic family offices now anchor nearly a third of institutional seed rounds.",
        "Average seed round sizes have crept up to $1.4 Mn, from $900K two years ago.",
      ],
      closing: "Whatever the attribution, the practical effect is visible in every founder WhatsApp group: the earliest capital in the stack is abundant again, and it is increasingly Indian.",
    }),
  },
  {
    title: "Agritech's Second Act: Drones, Credit and the 100-Million-Farmer Opportunity",
    categories: ["Technology", "Startups", "Ecosystem"],
    thumbnail: img("photo-1625246333195-78d9c38ad449"),
    views: 1120,
    snippet:
      "After a brutal funding winter, agritech is being rebuilt around three durable wedges — precision spraying, embedded credit and output market linkages that actually pay farmers faster.",
    content: article({
      topic: "agritech",
      lead: "Indian agritech is staging a disciplined comeback, with survivors of the funding winter converging on business models that monetise the farm economy's three chronic gaps: precision inputs, working capital and market access.",
      quote: "“The last cycle sold software to farmers. This cycle sells outcomes — more yield, faster payment, cheaper credit. Farmers pay for outcomes,” a sector veteran said.",
      points: [
        "Drone-spraying services have crossed 2 million acres covered, with unit economics finally positive.",
        "Embedded lending against warehouse receipts is growing 100% year-on-year.",
        "Farm-gate procurement startups report cutting farmer payment cycles from weeks to hours.",
        "The sector attracted $450 Mn in fresh capital this year, up from a trough of $180 Mn.",
      ],
      closing: "With rural data rails maturing and the government digitising land and crop records, investors believe agritech's total addressable market is finally becoming addressable in practice, not just in pitch decks.",
    }),
  },
  {
    title: "GCC Boom: Global Capability Centres Are Hiring Faster Than Startups",
    categories: ["Business", "Ecosystem"],
    thumbnail: img("photo-1497366216548-37526070297c"),
    views: 990,
    snippet:
      "India's 1,700 GCCs added more tech jobs this year than the entire startup ecosystem — reshaping salaries, talent flows and the founding pipeline in ways few predicted.",
    content: article({
      topic: "talent markets",
      lead: "Global capability centres have overtaken startups as the largest recruiters of Indian tech talent, a shift with profound consequences for compensation benchmarks, attrition and — counterintuitively — the future supply of founders.",
      quote: "“GCCs are finishing schools for operators. The product managers they train today are the founders of 2030,” a talent-fund investor observed.",
      points: [
        "GCCs added an estimated 180,000 tech roles this year, versus 120,000 across startups.",
        "Average senior-engineering compensation at GCCs now matches funded startups.",
        "Over 400 new centres are expected to open in the next three years, many in tier-2 cities.",
        "Alumni of GCC leadership programmes are founding startups at rising rates.",
      ],
      closing: "The talent tug-of-war is real, but ecosystem watchers argue the two models are symbiotic: GCCs deepen the operator bench that startups will eventually draft from.",
    }),
  },
  {
    title: "D2C Darling Mamaearth Parent Posts Strong Quarter: The Playbook Behind the Rebound",
    categories: ["E-Commerce", "Business"],
    thumbnail: img("photo-1596462502278-27bfdc403348"),
    views: 1450,
    snippet:
      "After a bruising post-IPO stretch, Honasa Consumer's turnaround quarter offers a case study in distribution discipline — and what D2C brands must unlearn to survive offline.",
    content: article({
      topic: "D2C",
      lead: "Honasa Consumer, the parent of Mamaearth, has posted its strongest quarter since listing, driven by a painful but decisive overhaul of its offline distribution strategy that industry watchers are already calling a template for the sector.",
      quote: "“Online built the brand. Offline builds the business. Every D2C founder learns this — the good ones learn it before the market forces them to,” a consumer-sector analyst said.",
      points: [
        "The company moved from super-stockists to direct distribution in its top 50 cities.",
        "Inventory days in trade were cut nearly in half, cleaning up channel health.",
        "Younger brands in the portfolio grew 30%+, reducing dependence on the flagship.",
        "Quick-commerce now contributes a double-digit share of online revenue.",
      ],
      closing: "The rebound strengthens the argument that India's D2C story is not over — it is simply graduating into a harder, more operational phase where brand heat matters less than shelf velocity.",
    }),
  },
  {
    title: "Climate Tech Crosses $1 Bn in Annual Funding as Carbon Markets Go Live",
    categories: ["Climate", "Funding", "Technology"],
    thumbnail: img("photo-1466611653911-95081537e5b7"),
    views: 1230,
    snippet:
      "India's compliance carbon market has switched on, and climate-tech founders are racing to build the measurement, trading and offset infrastructure it demands.",
    content: article({
      topic: "climate tech",
      lead: "Indian climate tech has crossed $1 Bn in annual venture funding for the first time, propelled by the launch of the national compliance carbon market and surging corporate demand for credible decarbonisation tools.",
      quote: "“Carbon is becoming a line item on every CFO's desk. Startups that make that line item smaller or more accurate will print money,” a climate-fund partner said.",
      points: [
        "MRV (measurement, reporting, verification) startups saw the sharpest funding growth.",
        "The compliance market covers heavy industry first, with 800+ obligated entities.",
        "Battery recycling and green hydrogen ventures closed the year's largest rounds.",
        "Corporate venture arms participated in a third of all climate deals.",
      ],
      closing: "With regulatory tailwinds now matching climate urgency, investors describe the sector as India's most predictable secular theme for the coming decade.",
    }),
  },
  {
    title: "Study Abroad, Earn at Home: Edtech Pivots to the Global Indian Student",
    categories: ["Startups", "Technology"],
    thumbnail: img("photo-1523240795612-9a054b0db644"),
    views: 870,
    snippet:
      "The post-pandemic edtech reset is complete, and the survivors have found a durable customer: the two million Indian students headed overseas — and the loans, test prep and housing they need.",
    content: article({
      topic: "edtech",
      lead: "India's edtech sector has completed its painful reinvention, with the strongest growth now coming from companies serving students going abroad — a market where willingness to pay was never in question.",
      quote: "“K-12 edtech sold hope to parents. Study-abroad edtech sells outcomes to adults. The second one survives funding winters,” an education investor noted.",
      points: [
        "Education loan disbursals to overseas students grew 35% year-on-year.",
        "Test-prep platforms report record cohorts for IELTS, GRE and GMAT.",
        "Cross-border student housing and fintech products are the fastest-scaling adjacencies.",
        "Several domestic K-12 players have pivoted or been acquired into the segment.",
      ],
      closing: "The lesson of the cycle, founders say, is timeless: build where the customer already spends, rather than where the pitch deck says they should.",
    }),
  },
  {
    title: "UPI Goes Global: Payments Now Live in Twelve Countries — What It Means for Startups",
    categories: ["Fintech", "Technology", "Ecosystem"],
    thumbnail: img("photo-1556155092-490a1ba16284"),
    views: 2760,
    snippet:
      "With UPI acceptance spreading from Singapore to Paris, Indian fintech startups suddenly have export-ready rails — and a first-mover shot at the global remittance stack.",
    content: article({
      topic: "payments infrastructure",
      lead: "UPI is now live in twelve countries, and the quiet internationalisation of India's payments rail is opening a new frontier for fintech startups: products built for the global Indian, powered by infrastructure the rest of the world is only beginning to copy.",
      quote: "“Every country that adopts UPI-style rails becomes a market an Indian fintech understands better than its local incumbents. That's a strange and wonderful advantage,” a payments founder said.",
      points: [
        "Cross-border UPI transactions have grown 8x since international rollout began.",
        "Remittance-focused startups are cutting transfer costs to under 1.5%.",
        "NPCI International has signed MoUs with a dozen additional central banks.",
        "Merchant acceptance abroad is concentrated in travel corridors popular with Indian tourists.",
      ],
      closing: "The playbook is reminiscent of how American networks exported card infrastructure in the 1970s — except this time the rails are public, instant and nearly free.",
    }),
  },
];

async function main() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected.");

  // Admin user
  const email = "admin@entrepreneurwoods.com";
  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name: "Mayank Jha",
      email,
      password: await bcrypt.hash("admin123", 8),
      type: "admin",
    });
    console.log(`Admin created: ${email} / admin123`);
  } else {
    console.log("Admin already exists.");
  }

  // Site settings
  await Setting.findOneAndUpdate(
    { key: "site" },
    {
      key: "site",
      tagline: "Where startup stories take root.",
      navLinks: [
        { title: "Funding", category: "Funding" },
        { title: "Startups", category: "Startups" },
        { title: "AI", category: "AI" },
        { title: "Fintech", category: "Fintech" },
        { title: "E-Commerce", category: "E-Commerce" },
        { title: "Technology", category: "Technology" },
      ],
    },
    { upsert: true }
  );
  console.log("Site settings saved.");

  // Posts
  const existing = await Post.countDocuments();
  if (existing > 0) {
    console.log(`${existing} posts already present — skipping post seed. (Drop the collection to reseed.)`);
  } else {
    const now = Date.now();
    const docs = POSTS.map((p, i) => {
      const created = new Date(now - i * 36 * 60 * 60 * 1000 - (i % 5) * 7 * 60 * 60 * 1000);
      return {
        uid: admin._id.toString(),
        creator: i % 3 === 0 ? "Mayank Jha" : i % 3 === 1 ? "EW Newsroom" : "Priya Sharma",
        title: p.title,
        content: p.content,
        contentSnippet: p.snippet,
        thumbnail: p.thumbnail,
        views: p.views,
        categories: p.categories,
        isoDate: created.toISOString(),
        src: "EW",
        featured: !!p.featured,
        createdAt: created,
        updatedAt: created,
      };
    });
    await Post.insertMany(docs);
    console.log(`${docs.length} posts seeded.`);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
