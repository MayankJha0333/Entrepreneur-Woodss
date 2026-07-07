import type { FeedDef } from "./types";

/**
 * Curated RSS sources for startup & entrepreneurship news.
 * All feeds verified working. `preselected` feeds are checked by default
 * on the import screen; the rest are opt-in.
 */
export const RSS_FEEDS: FeedDef[] = [
  {
    url: "https://inc42.com/feed",
    src: "INC42",
    region: "India",
    desc: "India's leading startup media — funding, unicorns, policy.",
    preselected: true,
  },
  {
    url: "https://indianstartupnews.com/rss",
    src: "IndianStartupNews",
    region: "India",
    desc: "Daily startup ecosystem headlines and analysis.",
    preselected: true,
  },
  {
    url: "https://yourstory.com/feed",
    src: "YourStory",
    region: "India",
    desc: "Founder stories, funding news and SMB coverage.",
    preselected: true,
  },
  {
    url: "https://economictimes.indiatimes.com/tech/startups/rssfeeds/78570561.cms",
    src: "ET Startups",
    region: "India",
    desc: "The Economic Times' startup and new-economy desk.",
  },
  {
    url: "https://techcrunch.com/feed",
    src: "TechCrunch",
    region: "Global",
    desc: "Silicon Valley startups, venture capital and big tech.",
  },
  {
    url: "https://venturebeat.com/feed/",
    src: "VentureBeat",
    region: "Global",
    desc: "Technology news with a focus on AI and enterprise.",
  },
  {
    url: "https://sifted.eu/feed",
    src: "Sifted",
    region: "Global",
    desc: "The Financial Times' European startup publication.",
  },
  {
    url: "https://www.eu-startups.com/feed/",
    src: "EU-Startups",
    region: "Global",
    desc: "Funding rounds and startup news across Europe.",
  },
  {
    url: "https://techstartups.com/feed/",
    src: "TechStartups",
    region: "Global",
    desc: "Startup funding, tech news and emerging companies.",
  },
  {
    url: "https://thestartupmag.com/feed/",
    src: "The Startup Magazine",
    region: "Global",
    desc: "Entrepreneurship advice, founder features and trends.",
  },
];

export const DEFAULT_FEEDS = RSS_FEEDS.filter((f) => f.preselected).map(({ url, src }) => ({ url, src }));
