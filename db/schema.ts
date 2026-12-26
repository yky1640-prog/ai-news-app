import { index, integer, pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("categories_user_name_unique").on(t.userId, t.name)],
);

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    source: text("source", { enum: ["techcrunch", "theverge"] }).notNull(),
    url: text("url").notNull(),
    originalTitle: text("original_title").notNull(),
    // 피드에 작성자가 없으면 null
    author: text("author"),
    titleKo: text("title_ko").notNull(),
    summaryKo: text("summary_ko").notNull(),
    // null이면 '미분류'
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    notionPageId: text("notion_page_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("articles_user_url_unique").on(t.userId, t.url),
    index("articles_user_published_idx").on(t.userId, t.publishedAt),
  ],
);
