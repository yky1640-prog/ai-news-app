import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "node:path";

export type NotionArticle = {
  title: string;
  summary: string;
  category: string;
  url: string;
  publishedAt: Date;
};

/** 설정이 잘못돼 사용자에게 그대로 보여 줄 수 있는 오류 */
export class NotionError extends Error {}

// 노션 rich_text 한 조각의 최대 길이
const TEXT_LIMIT = 2000;

const text = (content: string) => [{ text: { content: content.slice(0, TEXT_LIMIT) } }];
// select 이름에는 쉼표를 쓸 수 없다
const option = (name: string) => ({ name: name.replaceAll(",", " ") });

/** Notion MCP 서버를 stdio로 띄워 데이터베이스에 한 행을 만들고 페이지 ID를 돌려준다. */
export async function createNotionPage(article: NotionArticle): Promise<string> {
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) {
    throw new NotionError(".env.local에 NOTION_TOKEN과 NOTION_DATABASE_ID를 설정해 주세요.");
  }

  const client = new Client({ name: "ai-news-collector", version: "0.1.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [
      path.join(/* turbopackIgnore: true */ process.cwd(), "node_modules/@notionhq/notion-mcp-server/bin/cli.mjs"),
    ],
    env: { ...getDefaultEnvironment(), NOTION_TOKEN: token },
  });

  try {
    await client.connect(transport);

    const { tools } = await client.listTools();
    const createPage = tools.find((tool) => tool.name.endsWith("post-page"));
    if (!createPage) throw new Error("Notion MCP 서버에서 페이지 생성 도구를 찾지 못했습니다.");

    const result = await client.callTool({
      name: createPage.name,
      arguments: {
        parent: { database_id: databaseId },
        properties: {
          제목: { title: text(article.title) },
          요약: { rich_text: text(article.summary) },
          카테고리: { select: option(article.category) },
          출처: { url: article.url },
          날짜: { date: { start: article.publishedAt.toISOString() } },
        },
      },
    });
    return readPageId(result.content);
  } finally {
    await client.close();
  }
}

// 노션 API 오류는 예외가 아니라 본문({ object: "error" })으로 돌아온다
function readPageId(content: unknown): string {
  const raw = (content as { type: string; text?: string }[]).find((part) => part.type === "text")?.text ?? "";
  let body: { object?: string; id?: string; code?: string } = {};
  try {
    body = JSON.parse(raw);
  } catch {
    // 아래에서 원문을 담아 오류를 던진다
  }
  if (body.object === "page" && body.id) return body.id;

  console.error("Notion 응답:", raw);
  if (body.code === "unauthorized") throw new NotionError("노션 토큰이 올바르지 않습니다.");
  if (body.code === "object_not_found") {
    throw new NotionError("노션 데이터베이스를 찾지 못했습니다. ID와 통합 연결을 확인해 주세요.");
  }
  if (body.code === "validation_error") {
    throw new NotionError("노션 데이터베이스의 ID와 속성 이름·타입을 확인해 주세요.");
  }
  throw new Error("Notion 페이지를 만들지 못했습니다.");
}
