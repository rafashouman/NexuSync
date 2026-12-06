import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: import.meta.dirname,
  cacheComponents: true,
  partialPrefetching: true,
  webpack(config) {
    config.module.rules.push({
      test: /[\/]globals\.css$/,
      enforce: "pre",
      use: ["@tailwindcss/turbopack"],
    });
    return config;
  },
  turbopack: {
    rules: {
      // IMPORTANTE: somente globals.css entra aqui.
      // Com "*.css", o Turbopack desativa os CSS Modules (lanchonete.module.css / painel.module.css) e quebra o layout.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
