import type { NextConfig } from "next";

function resolveBasePath(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_BASE_PATH;
  if (explicit && explicit !== "/") {
    return explicit.replace(/\/$/, "");
  }
  const pagesUrl = process.env.CI_PAGES_URL;
  if (!pagesUrl) return undefined;
  try {
    const pathname = new URL(pagesUrl).pathname;
    if (!pathname || pathname === "/") return undefined;
    return pathname.replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

const basePath = resolveBasePath();

const nextConfig: NextConfig = {
  output: "export",
  reactCompiler: true,
  trailingSlash: true,
  basePath,
  assetPrefix: basePath,
};

export default nextConfig;
