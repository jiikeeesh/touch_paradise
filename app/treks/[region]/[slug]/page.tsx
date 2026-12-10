import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Mountain, Signal, MapPin, ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, Phone } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import TrekBookingForm from "@/components/TrekBookingForm";
import TrekIncludesExcludes from "@/components/TrekIncludesExcludes";
import TrekAdvisoryBanner from "@/components/TrekAdvisoryBanner";
import { prisma } from "@/lib/prisma";
import { getActiveNotices, getNoticeForSlug } from "@/lib/noticeHelpers";

// generateStaticParams pre-renders all known trek slugs at build time.
// This prevents the streaming/noindex issue where notFound() mid-stream causes
// Next.js to inject <meta name="robots" content="noindex"> on valid pages.
export async function generateStaticParams() {
  try {
    const treks = await (prisma as any).trek.findMany({
      select: { slug: true, region: { select: { slug: true } } },
    });
    return treks.map((t: { slug: string; region: { slug: string } }) => ({
      region: t.region.slug,
      slug: t.slug,
    }));
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ region: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  let trek = null;
  try {
    trek = await prisma.trek.findUnique({
      where: { slug },
      include: { region: true },
    });
  } catch (error) {
    console.error("TrekPage metadata error:", error);
  }
  
  if (!trek) {
    return { title: "Trek Not Found | Touch Paradise" };
  }

  // Trim description to ~160 chars for search snippets
  const rawDesc = trek.description ?? '';
  const shortDesc = rawDesc.length > 160
    ? rawDesc.slice(0, 157).trimEnd() + '...'
    : rawDesc;

  const coverImage = trek.images?.split('|')[0] || '/hero.png';
  const absoluteImage = coverImage.startsWith('http')
    ? coverImage
    : `https://touchparadise.com.np${coverImage}`;

  return {
    title: `${trek.title} Trekking Package | Touch Paradise Nepal`,
    description: shortDesc || `Book the ${trek.title} trek in ${trek.region?.name ?? 'Nepal'} with Touch Paradise. ${trek.durationDays} days, guided tour with all permits included.`,
    alternates: {
      canonical: `/treks/${trek.region.slug}/${trek.slug}`,
    },
    openGraph: {
      title: `${trek.title} | Touch Paradise`,
      description: shortDesc,
      images: [{ url: absoluteImage, width: 1200, height: 630, alt: trek.title }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${trek.title} | Touch Paradise`,
      description: shortDesc,
      images: [absoluteImage],
    },
  };
}

export default async function TrekPage({ params }: Props) {
  const { region: rawRegionSlug, slug: rawSlug } = await params;
  const regionSlug = decodeURIComponent(rawRegionSlug);
  const slug = decodeURIComponent(rawSlug);

  let trek = null;
  try {
    trek = await prisma.trek.findUnique({
      where: { slug },
      include: { region: true },
    });
  } catch (error) {
    console.error("Failed to load trek details:", error);
  }

  if (!trek || trek.region.slug !== regionSlug) {
    notFound();
  }

  const images = trek.images ? trek.images.split("|").filter(Boolean) : [];
  const coverImage = images[0] || "/hero.png";
  const itineraryDays = trek.itinerary ? trek.itinerary.split(/\r?\n/).filter(Boolean) : [];
  const highlightsList = trek.highlights ? trek.highlights.split(/\r?\n/).filter(Boolean) : [];

  // Fetch active notices and sibling treks in the same region for internal linking
  const [activeNotices, relatedTreks] = await Promise.all([
    getActiveNotices(),
    prisma.trek
      .findMany({
        where: {
          regionId: trek.regionId,
          id: { not: trek.id },
        },
        orderBy: { title: "asc" },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          durationDays: true,
          difficulty: true,
          price: true,
          images: true,
        },
      })
      .catch(() => []),
  ]);
  const trekNotice = getNoticeForSlug(activeNotices, "TREK", trek.slug)
    ?? getNoticeForSlug(activeNotices, "REGION", trek.region.slug);
  const trekIsAffected = trekNotice?.severity === "CLOSURE";
  const trekAdvisory = !trekIsAffected && trekNotice?.severity === "ADVISORY" ? trekNotice : null;

  return (
    <PageLayout showPadding={false}>
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] w-full pt-20">
        <div className="absolute inset-0 z-0">
          <Image
            src={coverImage}
            alt={trek.title}
            fill
            priority
            loading="eager"
            sizes="100vw"
            className="object-cover brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
        </div>

        <div className="container mx-auto px-4 h-full relative z-10 flex flex-col justify-end pb-16">
          <Link
            href={`/treks/${regionSlug}`}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium mb-6 w-fit transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {trek.region.name} Region
          </Link>
          
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
              {trek.region.name}
            </span>
            <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg border border-white/20">
              {trek.difficulty}
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight max-w-4xl">
            {trek.title}
          </h1>

          {/* Quick Stats Banner */}
          <div className="flex flex-wrap items-center gap-6 md:gap-10 pt-6 border-t border-white/20 text-white">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-emerald-400" />
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-white/70">Duration</p>
                <p className="font-bold">{trek.durationDays} Days</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Mountain className="w-6 h-6 text-emerald-400" />
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-white/70">Max Alt</p>
                <p className="font-bold">{trek.altitude}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Signal className="w-6 h-6 text-emerald-400" />
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-white/70">Season</p>
                <p className="font-bold">{trek.season}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flood Alert — Full Blocking Notice for affected treks */}
      {trekIsAffected && trekNotice && (
        <section className="relative z-10">
          {/* Top strip */}
          <div className="w-full bg-gradient-to-r from-red-700 via-red-600 to-orange-600 py-4 px-4">
            <div className="container mx-auto flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-white flex-shrink-0" strokeWidth={2.5} />
              <p className="text-white font-semibold text-sm">
                <span className="bg-white text-red-700 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mr-2">Notice</span>
                {trekNotice.headline}
              </p>
            </div>
          </div>

          {/* Main blocking notice */}
          <div className="bg-gradient-to-br from-red-950 via-red-900 to-orange-950 py-20 px-4">
            <div className="container mx-auto max-w-2xl text-center">
              {/* Animated warning icon */}
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-red-500/40 rounded-full blur-3xl animate-pulse" />
                <div className="relative w-28 h-28 bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center shadow-2xl shadow-red-950/80 mx-auto border-4 border-red-400/30">
                  <AlertTriangle className="w-14 h-14 text-white" strokeWidth={2} />
                </div>
              </div>

              {/* Live status badge */}
              <div className="flex items-center justify-center gap-2.5 mb-5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                </span>
                <span className="text-red-300 text-xs font-black uppercase tracking-[0.2em]">
                  {trekNotice.headline}
                </span>
              </div>

              <h2 className="text-3xl md:text-5xl font-black text-white mb-5 leading-tight">
                {trek.title}
                <br />
                <span className="text-red-300 text-2xl md:text-3xl font-bold">is Currently Closed</span>
              </h2>

              <p className="text-red-200 text-base md:text-lg leading-relaxed mb-10 max-w-xl mx-auto">
                {trekNotice.detail}
              </p>

              {/* Stats grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 text-left">
                <div className="bg-white/10 rounded-2xl p-5 border border-white/10 backdrop-blur-sm">
                  <p className="text-red-300 text-[10px] font-black uppercase tracking-widest mb-1">Closed Since</p>
                  <p className="text-white font-bold text-sm">{trekNotice.actionText || "See notice below"}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-5 border border-white/10 backdrop-blur-sm">
                  <p className="text-red-300 text-[10px] font-black uppercase tracking-widest mb-1">Est. Reopening</p>
                  <p className="text-white font-bold text-sm">{trekNotice.resolveBy || "TBC"}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-5 border border-white/10 backdrop-blur-sm">
                  <p className="text-red-300 text-[10px] font-black uppercase tracking-widest mb-1">Your Booking</p>
                  <p className="text-white font-bold text-sm">Free reschedule</p>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2.5 bg-white text-red-700 font-bold px-8 py-4 rounded-full hover:bg-red-50 transition-all shadow-xl shadow-red-950/50 text-sm"
                >
                  <Phone className="w-4 h-4" />
                  Contact Us — Rebook at No Charge
                </Link>
                <Link
                  href="/treks"
                  className="inline-flex items-center justify-center gap-2 bg-red-500/30 border border-red-400/40 text-white font-bold px-8 py-4 rounded-full hover:bg-red-500/40 transition-colors text-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Browse Open Treks
                </Link>
              </div>

              <p className="text-red-400 text-xs">
                This page will be updated as soon as trails reopen. Last checked:{" "}
                <strong className="text-red-300">{new Date(trekNotice.updatedAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Advisory Banner — caution notice for open-but-affected treks */}
      {!trekIsAffected && trekAdvisory && (
        <TrekAdvisoryBanner
          advisory={{
            level: "caution",
            headline: trekAdvisory.headline,
            detail: trekAdvisory.detail,
            action: trekAdvisory.actionText || undefined,
            resolveBy: trekAdvisory.resolveBy || undefined,
          }}
          variant="section"
          dismissible
        />
      )}

      {/* Main Layout */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Left Column (Details) */}
            <div className="lg:col-span-2 space-y-12">
              
              {/* Overview */}
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Overview</h2>
                <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                  {trek.description.split('\n').map((paragraph: string, i: number) => (
                    <p key={i} className="mb-4">{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Gallery */}
              {images.length > 0 && (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">Gallery</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4">
                    {[...images].sort(() => Math.random() - 0.5).slice(0, 6).map((src: string, i: number) => {
                      let containerClasses = "relative rounded-2xl overflow-hidden group ";
                      if (i === 0) {
                        containerClasses += "sm:col-span-2 md:col-span-8 md:row-span-2 h-[300px] md:h-[400px]";
                      } else if (i === 1 || i === 2) {
                        containerClasses += "sm:col-span-1 md:col-span-4 h-[142px] md:h-[192px]";
                      } else {
                        // i === 3, 4, 5
                        containerClasses += "sm:col-span-1 md:col-span-4 h-[200px] md:h-[250px]";
                      }

                      return (
                        <div key={i} className={containerClasses}>
                          <Image
                            src={src}
                            alt={`${trek.title} gallery ${i + 1}`}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Highlights */}
              {highlightsList.length > 0 && (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">Highlights</h2>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {highlightsList.map((highlight: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-600 leading-relaxed">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Itinerary */}
              {itineraryDays.length > 0 && (
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">Detailed Itinerary</h2>
                  <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:ml-6 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-emerald-300 before:to-transparent">
                    {itineraryDays.map((dayLine: string, i: number) => {
                      const match = dayLine.match(/^(Day\s*\d+):(.*)$/i);
                      const title = match ? match[1] : `Day ${i + 1}`;
                      const details = match ? match[2].trim() : dayLine.trim();

                      return (
                        <div key={i} className="relative flex items-start gap-6">
                          <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 bg-white rounded-full border-4 border-emerald-100 flex items-center justify-center relative z-10 shadow-sm">
                            <MapPin className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
                          </div>
                          <div className="pt-1.5 md:pt-2.5 flex-1 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                            <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
                            <p className="text-slate-600 leading-relaxed text-sm md:text-base">{details}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}



              {/* Includes / Excludes */}
              <TrekIncludesExcludes />
            </div>

            {/* Right Column (Booking Form Sidebar) */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 space-y-6">
                
                {/* Price CTA */}
                <div className="bg-slate-900 rounded-3xl p-8 shadow-xl text-center text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-48 h-48 bg-emerald-600/20 blur-[60px] rounded-full" />
                  
                  <p className="text-slate-400 font-semibold mb-2 uppercase tracking-widest text-xs">Starting From</p>
                  <p className="text-5xl font-bold mb-6 text-emerald-400 font-mono tracking-tighter">
                    ${trek.price.toLocaleString()}
                  </p>
                  
                  <div className="space-y-3 text-sm text-left mb-8 border-t border-white/10 pt-6">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-300">Expert local guides & porters</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-300">All required trekking permits</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-slate-300">Accommodation during trek</span>
                    </div>
                  </div>
                </div>

                {/* Booking Form Component */}
                <TrekBookingForm trekTitle={trek.title} />

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Related Treks in Same Region (Internal Linking) */}
      {relatedTreks.length > 0 && (
        <section className="py-16 bg-white border-t border-slate-100">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">
                  Explore More in {trek.region.name}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Related Treks in {trek.region.name}
                </h2>
              </div>
              <Link
                href={`/treks/${regionSlug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
              >
                View all {trek.region.name} treks
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedTreks.map((rel) => {
                const relImg = rel.images?.split("|")[0] || "/hero.png";
                return (
                  <Link
                    key={rel.id}
                    href={`/treks/${regionSlug}/${rel.slug}`}
                    className="group bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 hover:border-emerald-200 hover:shadow-lg transition-all flex flex-col"
                  >
                    <div className="relative h-44 overflow-hidden bg-slate-200">
                      <Image
                        src={relImg}
                        alt={rel.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                          {rel.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-500">
                          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-medium">
                            {rel.durationDays} days
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-medium">
                            {rel.difficulty}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
                        <span className="font-bold text-emerald-700 text-sm">
                          ${rel.price.toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 group-hover:translate-x-0.5 transition-transform">
                          View Trek <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </PageLayout>
  );
}
