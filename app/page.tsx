import type { Metadata } from "next";
import PageLayout from "@/components/PageLayout";
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};
import Hero from "@/components/Hero";
import FeaturedTreks, { type FeaturedTrekItem } from "@/components/FeaturedTreks";
import FeaturedVideos from "@/components/FeaturedVideos";
import Services from "@/components/Services";
import About from "@/components/About";
import ReviewsSection from "@/components/ReviewsSection";

import { prisma } from "@/lib/prisma";

export default async function Home() {
  const [guideCount, heroImgSetting, rawFeaturedTreks] = await Promise.all([
    prisma.teamMember.count().catch(() => 0),
    prisma.siteSetting
      .findUnique({
        where: { key: "hero_image" },
      })
      .catch(() => null),
    prisma.trek
      .findMany({
        take: 3,
        orderBy: { createdAt: "asc" },
        select: {
          title: true,
          description: true,
          images: true,
          durationDays: true,
          difficulty: true,
          altitude: true,
          price: true,
          slug: true,
          region: { select: { slug: true } },
        },
      })
      .catch(() => []),
  ]);

  const featuredTreks: FeaturedTrekItem[] = rawFeaturedTreks.map((trek) => ({
    title: trek.title,
    description: trek.description,
    image: trek.images ? trek.images.split("|")[0].trim() : "/everest.png",
    duration: `${trek.durationDays || 1} Days`,
    difficulty: trek.difficulty,
    altitude: trek.altitude,
    price: `$${trek.price || 0}`,
    slug: trek.slug,
    regionSlug: trek.region.slug,
  }));

  return (
    <PageLayout showPadding={false}>
      <Hero image={heroImgSetting?.value || undefined} />
      <FeaturedTreks initialTreks={featuredTreks} />
      <FeaturedVideos />
      <Services />
      <About guideCount={guideCount} />
      <ReviewsSection />
    </PageLayout>
  );
}
