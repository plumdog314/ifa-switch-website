import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 旧サイト（WordPress, 2015〜2025年）の記事URLを、内容の近い今のページへ恒久的に転送する。
// 旧URLが404のままだと、長年たまった検索評価や外部リンクが失われるため。
// source は日本語をパーセントエンコードし、path-to-regexp の特殊文字はエスケープする。
const toSource = (path: string) =>
  path
    .split("/")
    .map((seg) => encodeURIComponent(seg).replace(/[!'()*:+?{}]/g, (c) => `\\${c}`))
    .join("/");

const nextConfig: NextConfig = {
  // ISR時にもブログのMarkdownを読めるよう同梱する
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
  async redirects() {
    const legacyRedirects: Record<string, string> = JSON.parse(
      readFileSync(join(process.cwd(), "src/lib/legacy-redirects.json"), "utf8"),
    );
    return [
      ...Object.entries(legacyRedirects).map(([from, to]) => ({
        source: toSource(from),
        destination: to,
        permanent: true,
      })),
      // 2025年版サイトの短いコラム（/topics/日付-番号）と規約ページ
      { source: "/topics/:path*", destination: "/blog", permanent: true },
      { source: "/terms_and_conditions", destination: "/terms", permanent: true },
      { source: "/whole-site-ssl", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
