import { fetchZennFeed } from "../src/lib/feed-fetcher";

async function main() {
  console.log("Fetching Zenn feed...\n");
  const result = await fetchZennFeed();

  if (!result.success) {
    console.error("Error:", result.error);
    process.exit(1);
  }

  console.log(`Fetched ${result.articles.length} articles:\n`);

  for (const article of result.articles.slice(0, 5)) {
    console.log(`- ${article.title}`);
    console.log(`  URL: ${article.url}`);
    console.log(`  Author: ${article.author ?? "N/A"}`);
    console.log(`  Published: ${article.publishedAt.toISOString()}`);
    console.log();
  }

  if (result.articles.length > 5) {
    console.log(`... and ${result.articles.length - 5} more articles`);
  }
}

main();
