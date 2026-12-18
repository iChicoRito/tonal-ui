import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  devIndicators: false,
  turbopack: {
    root: import.meta.dirname,
  },
}

export default nextConfig
