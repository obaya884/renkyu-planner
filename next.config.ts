import type { NextConfig } from "next";
import { securityHeaders } from "./src/app/securityHeaders";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // next dev に AGENTS.md を作らせない（同じ案内が CLAUDE.md の「Next.js の注意」にある）
  agentRules: false,
  // 全ページに CSP ほかのヘッダーを付ける（N-12、要件定義書 §2.1）
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [...securityHeaders({ isDev: process.env.NODE_ENV === "development" })],
      },
    ];
  },
};

export default nextConfig;
