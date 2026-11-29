import type { MetadataRoute } from "next";

import { appCatalog } from "@/data/appCatalog";
import { COMMERCE_PATH, PLATFORM_PATH, PROJECTS_PATH, SOLUTION_PATHS } from "@/data/commercialRoutes";

/** Only canonical commercial pages belong in the sitemap; old service URLs redirect. */
const servicePaths = [COMMERCE_PATH, ...Object.values(SOLUTION_PATHS), PLATFORM_PATH, "/vitrine-18", "/apps"];

/** Template demos use fictional brands: they stay out of the sitemap so search focuses on the pages that sell.
 *  /templates (the gallery) and /templates/cyber-oregon (indexed on purpose) are listed by hand below. */
const isTemplateDemo = (path: string) => path.startsWith("/templates/");

const publicPaths = [...new Set([
  "/",
  ...servicePaths,
  PROJECTS_PATH,
  "/quem-somos",
  "/contato",
  "/arcsync",
  "/visionsync",
  "/templates",
  "/templates/cyber-oregon",
  "/calculadora-cpa",
  "/privacidade",
  ...appCatalog.map(app => app.path).filter((path) => !isTemplateDemo(path)),
])];

function priorityOf(path: string) {
  if (path === "/") return 1;
  if (servicePaths.includes(path)) return 0.9;
  if (path === "/contato" || path === "/quem-somos") return 0.7;
  if (path === "/calculadora-cpa") return 0.6;
  return 0.4;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({
    url: `https://nexusync.online${path}`,
    changeFrequency: "monthly",
    priority: priorityOf(path),
  }));
}
