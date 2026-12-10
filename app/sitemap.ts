import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const BASE_URL = "https://touchparadise.com.np";

function encodeSlug(slug: string | null | undefined): string | null {
  const cleaned = slug?.trim();
  if (!cleaned) return null;
  return encodeURIComponent(cleaned);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Static canonical routes (all return 200)
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/treks`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/reviews`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/team`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    const [regions, treks, serviceCategories, services] = await Promise.all([
      prisma.region.findMany({
        orderBy: { slug: "asc" },
        select: { slug: true, createdAt: true },
      }),
      prisma.trek.findMany({
        orderBy: { slug: "asc" },
        select: {
          slug: true,
          createdAt: true,
          region: { select: { slug: true } },
        },
      }),
      prisma.serviceCategory.findMany({
        orderBy: { slug: "asc" },
        select: { slug: true, createdAt: true },
      }),
      prisma.service.findMany({
        orderBy: { slug: "asc" },
        select: {
          slug: true,
          createdAt: true,
          category: { select: { slug: true } },
        },
      }),
    ]);

    for (const region of regions) {
      const regSlug = encodeSlug(region.slug);
      if (!regSlug) continue;
      dynamicRoutes.push({
        url: `${BASE_URL}/treks/${regSlug}`,
        lastModified: region.createdAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const trek of treks) {
      const regSlug = encodeSlug(trek.region?.slug);
      const trekSlug = encodeSlug(trek.slug);
      if (!regSlug || !trekSlug) continue;
      dynamicRoutes.push({
        url: `${BASE_URL}/treks/${regSlug}/${trekSlug}`,
        lastModified: trek.createdAt,
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }

    for (const cat of serviceCategories) {
      const catSlug = encodeSlug(cat.slug);
      if (!catSlug) continue;
      dynamicRoutes.push({
        url: `${BASE_URL}/services/${catSlug}`,
        lastModified: cat.createdAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const svc of services) {
      const catSlug = encodeSlug(svc.category?.slug);
      const svcSlug = encodeSlug(svc.slug);
      if (!catSlug || !svcSlug) continue;
      dynamicRoutes.push({
        url: `${BASE_URL}/services/${catSlug}/${svcSlug}`,
        lastModified: svc.createdAt,
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
  } catch (error) {
    console.error("Sitemap: Failed to fetch dynamic routes:", error);
  }

  // Deduplicate URLs to guarantee no duplicate entries in sitemap.xml
  const seen = new Set<string>();
  const allRoutes: MetadataRoute.Sitemap = [];
  for (const entry of [...staticRoutes, ...dynamicRoutes]) {
    if (!seen.has(entry.url)) {
      seen.add(entry.url);
      allRoutes.push(entry);
    }
  }

  return allRoutes;
}
