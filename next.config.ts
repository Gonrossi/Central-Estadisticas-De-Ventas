import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/inicio", destination: "/", permanent: true },
      { source: "/landing", destination: "/", permanent: true },
      { source: "/ventas", destination: "/panel/ventas", permanent: true },
      { source: "/publicidad", destination: "/panel/publicidad", permanent: true },
      { source: "/trafico", destination: "/panel/trafico", permanent: true },
      { source: "/productos", destination: "/panel/productos", permanent: true },
      { source: "/reportes", destination: "/panel/reportes", permanent: true },
      { source: "/conexiones", destination: "/panel/conexiones", permanent: true },
    ];
  },
};

export default nextConfig;
