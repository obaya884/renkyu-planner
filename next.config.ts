import type { NextConfig } from "next";
import { securityHeaders } from "./src/app/securityHeaders";

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
