import Parser from "rss-parser";

const FEEDS = [
  { source: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { source: "theverge", name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
] as const;

const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_EXCERPT = 1500;

export type FeedItem = {
  source: (typeof FEEDS)[number]["source"];
  url: string;
  originalTitle: string;
  author: string | null;
  excerpt: string;
  publishedAt: Date;
};

// Atom의 summary는 HTML 그대로라서 태그와 문자 참조를 직접 푼다
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function toText(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
      const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

async function readFeed({ source, url }: (typeof FEEDS)[number]): Promise<FeedItem[]> {
  // TechCrunch는 User-Agent가 없는 요청을 403으로 거절한다
  const response = await fetch(url, {
    headers: { "User-Agent": "ai-news-collector/0.1 (RSS reader)" },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const feed = await new Parser().parseString(await response.text());

  const since = Date.now() - WINDOW_MS;
  return feed.items.flatMap((item) => {
    // 발행일이 없으면 24시간 이내인지 알 수 없으므로 제외한다
    if (!item.link || !item.title || !item.isoDate) return [];
    const publishedAt = new Date(item.isoDate);
    if (publishedAt.getTime() < since) return [];
    const { author } = item as { author?: string };
    return {
      source,
      url: item.link,
      originalTitle: item.title,
      author: item.creator ?? author ?? null,
      // The Verge는 contentSnippet이 본문 전체라서 summary를 먼저 쓴다
      excerpt: toText(item.summary || item.contentSnippet || "").slice(0, MAX_EXCERPT),
      publishedAt,
    };
  });
}

/** 두 피드에서 지난 24시간의 기사를 읽는다. 하나가 실패해도 나머지는 돌려주고, 실패한 곳의 이름을 함께 알린다. */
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
