export function pageHead(page: string, description: string) {
  return {
    meta: [
      { title: `${page} · SHOP LEDGER` },
      { name: "description", content: description },
      { property: "og:title", content: `${page} · SHOP LEDGER` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
