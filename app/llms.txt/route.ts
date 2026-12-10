import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const BASE_URL = "https://touchparadise.com.np";

function cleanInline(text: string | null | undefined, maxLen = 160): string {
  if (!text) return "";
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}

export async function GET() {
  let regions: Array<{
    name: string;
    slug: string;
    description: string;
    treks: Array<{
      title: string;
      slug: string;
      durationDays: number;
      difficulty: string;
      altitude: string;
      price: number;
    }>;
  }> = [];

  let categories: Array<{
    name: string;
    slug: string;
    description: string;
    services: Array<{
      title: string;
      slug: string;
      durationDays: number | null;
      price: number;
    }>;
  }> = [];

  try {
    [regions, categories] = await Promise.all([
      prisma.region.findMany({
        orderBy: { name: "asc" },
        select: {
          name: true,
          slug: true,
          description: true,
          treks: {
            orderBy: { title: "asc" },
            select: {
              title: true,
              slug: true,
              durationDays: true,
              difficulty: true,
              altitude: true,
              price: true,
            },
          },
        },
      }),
      prisma.serviceCategory.findMany({
        orderBy: { name: "asc" },
        select: {
          name: true,
          slug: true,
          description: true,
          services: {
            orderBy: { title: "asc" },
            select: {
              title: true,
              slug: true,
              durationDays: true,
              price: true,
            },
          },
        },
      }),
    ]);
  } catch (error) {
    console.error("llms.txt: Failed to fetch dynamic catalog:", error);
  }

  const lines: string[] = [
    "# Touch Paradise",
    "",
    "> Touch Paradise is a registered, TAAN-certified Himalayan trekking, expedition, and adventure travel agency based in Balaju, Kathmandu, Nepal (Reg. No: 66179/066/067). We organize guided treks, peak climbing, cultural tours, rafting, jungle safaris, and custom Himalayan itineraries across Nepal.",
    "",
    "## Company & Contact",
    "",
    `- Website: ${BASE_URL}`,
    "- Office: Balaju, Kathmandu, Nepal (P.O. Box: 44600)",
    "- Email: info@touchparadise.com.np",
    "- Phone / WhatsApp: +977 9841259682",
    "- Office Hours: Sun–Fri, 9:00 AM – 6:00 PM (NPT); Saturday closed",
    "",
    "## Main Pages",
    "",
    `- [Home](${BASE_URL}/): Overview of featured Himalayan treks, adventure services, videos, and client reviews`,
    `- [All Treks & Regions](${BASE_URL}/treks): Browse all trekking regions and packages in Nepal`,
    `- [Services & Adventures](${BASE_URL}/services): Peak climbing, tours, rafting, jungle safaris, flights, and other adventure services`,
    `- [About Us](${BASE_URL}/about): Company background, certifications, and mission`,
    `- [Our Team](${BASE_URL}/team): Experienced licensed Nepali trekking guides and staff`,
    `- [Customer Reviews](${BASE_URL}/reviews): Verified traveler testimonials and review submission form`,
    `- [Contact & Booking Inquiry](${BASE_URL}/contact): Direct inquiry form for custom itineraries and bookings`,
    `- [XML Sitemap](${BASE_URL}/sitemap.xml): Full index of public URLs`,
  ];

  if (regions.length > 0) {
    lines.push("", "## Trekking Regions", "");
    for (const region of regions) {
      const desc = cleanInline(region.description);
      const countText =
        region.treks.length > 0
          ? ` (${region.treks.length} trek${region.treks.length === 1 ? "" : "s"})`
          : "";
      lines.push(
        `- [${region.name}](${BASE_URL}/treks/${region.slug})${countText}${desc ? `: ${desc}` : ""}`
      );
    }

    const regionsWithTreks = regions.filter((r) => r.treks.length > 0);
    if (regionsWithTreks.length > 0) {
      lines.push("", "## Trekking Packages");
      for (const region of regionsWithTreks) {
        lines.push("", `### ${region.name}`, "");
        for (const trek of region.treks) {
          const details = [
            `${trek.durationDays} days`,
            trek.difficulty,
            trek.altitude || null,
            `$${trek.price.toLocaleString()}`,
          ]
            .filter(Boolean)
            .join(", ");
          lines.push(
            `- [${trek.title}](${BASE_URL}/treks/${region.slug}/${trek.slug}): ${details}`
          );
        }
      }
    }
  }

  if (categories.length > 0) {
    lines.push("", "## Adventure Services & Categories", "");
    for (const cat of categories) {
      const desc = cleanInline(cat.description);
      lines.push(
        `- [${cat.name}](${BASE_URL}/services/${cat.slug})${desc ? `: ${desc}` : ""}`
      );
      for (const svc of cat.services) {
        const details = [
          svc.durationDays ? `${svc.durationDays} days` : null,
          `$${svc.price.toLocaleString()}`,
        ]
          .filter(Boolean)
          .join(", ");
        lines.push(
          `  - [${svc.title}](${BASE_URL}/services/${cat.slug}/${svc.slug})${details ? `: ${details}` : ""}`
        );
      }
    }
  }

  lines.push("");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
