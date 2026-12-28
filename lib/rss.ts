import Parser from "rss-parser";

const FEEDS = [
  { source: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { source: "theverge", name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
] as const;

const MAX_PER_FEED = 20;
const MAX_EXCERPT = 1500;

export type FeedItem = {
  source: (typeof FEEDS)[number]["source"];
  url: string;
  originalTitle: string;
  author: string | null;
  excerpt: string;
  publishedAt: Date;
};

async function readFeed({ source, url }: (typeof FEEDS)[number]): Promise<FeedItem[]> {
  // TechCrunch는 User-Agent가 없는 요청을 403으로 거절한다
  const response = await fetch(url, {
    headers: { "User-Agent": "ai-news-collector/0.1 (RSS reader)" },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const feed = await new Parser().parseString(await response.text());

  return feed.items.slice(0, MAX_PER_FEED).flatMap((item) => {
    if (!item.link || !item.title) return [];
    const { author } = item as { author?: string };
    return {
      source,
      url: item.link,
      originalTitle: item.title,
      author: item.creator ?? author ?? null,
      excerpt: (item.contentSnippet ?? "").slice(0, MAX_EXCERPT),
      publishedAt: item.isoDate ? new Date(item.isoDate) : new Date(),
    };
  });
}

/** 두 피드를 읽는다. 하나가 실패해도 나머지는 돌려주고, 실패한 곳의 이름을 함께 알린다. */
export async function readFeeds() {
  const results = await Promise.allSettled(FEEDS.map(readFeed));
  const items: FeedItem[] = [];
  const failedFeeds: string[] = [];

  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      items.push(...result.value);
    } else {
      console.error(result.reason);
      failedFeeds.push(FEEDS[i].name);
    }
  });

  // 같은 URL은 한 번만
  return { items: [...new Map(items.map((item) => [item.url, item])).values()], failedFeeds };
}
