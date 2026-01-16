import { describe, expect, it } from "vitest";
import { parseFeedXml } from "./feed-fetcher";

const validRssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Zenn</title>
    <link>https://zenn.dev</link>
    <item>
      <title>TypeScript の新機能について</title>
      <link>https://zenn.dev/example/articles/typescript-new-features</link>
      <pubDate>Mon, 01 Jan 2024 00:00:00 GMT</pubDate>
      <dc:creator>example_author</dc:creator>
      <description>TypeScript 5.x の新機能を紹介します。</description>
    </item>
    <item>
      <title>React 19 入門</title>
      <link>https://zenn.dev/example/articles/react-19-intro</link>
      <pubDate>Tue, 02 Jan 2024 00:00:00 GMT</pubDate>
      <dc:creator>another_author</dc:creator>
      <description>React 19 の変更点を解説します。</description>
    </item>
  </channel>
</rss>`;

const incompleteItemXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Zenn</title>
    <item>
      <title>タイトルのみ</title>
    </item>
    <item>
      <title>完全なアイテム</title>
      <link>https://zenn.dev/example/articles/complete</link>
      <pubDate>Mon, 01 Jan 2024 00:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>`;

const invalidXml = `<not valid xml`;

describe("parseFeedXml", () => {
  it("正常な RSS をパースできる", async () => {
    const result = await parseFeedXml(validRssXml);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.articles).toHaveLength(2);
    expect(result.articles[0].title).toBe("TypeScript の新機能について");
    expect(result.articles[0].url).toBe(
      "https://zenn.dev/example/articles/typescript-new-features",
    );
    expect(result.articles[0].publishedAt).toBeInstanceOf(Date);
  });

  it("必須フィールドが欠けているアイテムはスキップされる", async () => {
    const result = await parseFeedXml(incompleteItemXml);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.articles).toHaveLength(1);
    expect(result.articles[0].title).toBe("完全なアイテム");
  });

  it("不正な XML はエラーを返す", async () => {
    const result = await parseFeedXml(invalidXml);

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error).toContain("Failed to parse feed");
  });
});
