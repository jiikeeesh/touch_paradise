import type { Metadata } from "next";
import Image from "next/image";
import {
  Clock,
  CircleDollarSign,
  Calendar,
  Share2,
  ChevronRight,
  Info,
  Camera,
  MapPin,
} from "lucide-react";
import PageLayout from "@/components/PageLayout";
import TrekBookingForm from "@/components/TrekBookingForm";
import TrekAdvisoryBanner from "@/components/TrekAdvisoryBanner";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getActiveNotices, getNoticeForSlug } from "@/lib/noticeHelpers";

// generateStaticParams pre-renders all known service slugs at build time.
// Prevents streaming/noindex injection when notFound() fires mid-stream.
export async function generateStaticParams() {
  try {
    const services = await prisma.service.findMany({
      select: { slug: true, category: { select: { slug: true } } },
    });
    return services.map((s) => ({
      category: s.category.slug,
      slug: s.slug,
    }));
  } catch {
    return [];
  }
}

interface Props {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: rawCategorySlug, slug: rawSlug } = await params;
  const categorySlug = decodeURIComponent(rawCategorySlug);
  const slug = decodeURIComponent(rawSlug);
  let service = null;
  try {
    service = await prisma.service.findUnique({
      where: { slug },
    });
  } catch (error) {
    console.error("ServiceDetailsPage metadata error:", error);
  }

  if (!service) return { title: "Service Not Found" };

  return {
    title: `${service.title} | Touch Paradise`,
    description: service.description,
    alternates: {
      canonical: `/services/${categorySlug}/${service.slug}`,
    },
  };
}

export default async function ServiceDetailsPage({ params }: Props) {
  const { slug: rawSlug, category: rawCategorySlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const categorySlug = decodeURIComponent(rawCategorySlug);

  let service = null;
  try {
    service = await prisma.service.findUnique({
      where: { slug },
      include: {
        category: true,
      },
    });
  } catch (error) {
    console.error("Failed to load service details:", error);
  }

  if (!service || service.category.slug !== categorySlug) notFound();

  const allImages = service.images ? service.images.split("|").filter(Boolean) : [];
  const mainImage = allImages[0] || "/hero.png";
  const rawItinerary = service.itinerary || "";
  const itineraryDays = rawItinerary
    ? (rawItinerary.includes("|") && !rawItinerary.includes("\n")
        ? rawItinerary.split("|")
        : rawItinerary.split("\n")
      ).filter(line => line.trim().length > 0)
    : [];

  const [activeNotices, relatedServices] = await Promise.all([
    getActiveNotices(),
    prisma.service
      .findMany({
        where: {
          categoryId: service.categoryId,
          id: { not: service.id },
        },
        orderBy: { title: "asc" },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          durationDays: true,
          price: true,
          images: true,
        },
      })
      .catch(() => []),
  ]);
  const serviceNotice = getNoticeForSlug(activeNotices, "SERVICE", slug);

  return (
    <PageLayout showPadding={false}>
      <div className="bg-slate-50 min-h-screen">
        {/* Breadcrumbs */}
        <div className="bg-white border-b border-slate-100">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Link href="/services" className="hover:text-emerald-600">Services</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={`/services/${service.category.slug}`} className="hover:text-emerald-600">
                {service.category.name}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-slate-900 truncate">{service.title}</span>
            </nav>
          </div>
        </div>

        {/* Hero Section */}
        <section className="relative h-[65vh] md:h-[75vh]">
          <Image
            src={mainImage}
            alt={service.title}
            fill
            priority
            loading="eager"
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl">
                <div className="inline-flex items-center gap-2 bg-emerald-500 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                   {service.category.name}
                </div>
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                  {service.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-6 text-white/90">
                  {service.durationDays && (
                    <div className="flex items-center gap-2">
                       <Clock className="w-5 h-5 text-emerald-400" />
                       <span className="font-medium">{service.durationDays} Days Duration</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                     <CircleDollarSign className="w-5 h-5 text-emerald-400" />
                     <span className="font-medium">Price from ${service.price.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Advisory Banner for Services */}
        {serviceNotice && (
          <TrekAdvisoryBanner
            advisory={{
              level: serviceNotice.severity === "CLOSURE" ? "caution" : "info",
              headline: serviceNotice.headline,
              detail: serviceNotice.detail,
              action: serviceNotice.actionText || undefined,
              resolveBy: serviceNotice.resolveBy || undefined,
            }}
            variant="section"
            dismissible={false}
          />
        )}

        {/* Content Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Left Column - Details */}
              <div className="lg:col-span-2 space-y-12">
                {/* Description */}
                <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                     <Info className="w-6 h-6 text-emerald-500" />
                     Overview
                  </h2>
                  <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {service.description}
                  </div>
                </div>

                {/* Itinerary if exists */}
                {itineraryDays.length > 0 && (
                  <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                       <Calendar className="w-6 h-6 text-emerald-500" />
                       Itinerary / Highlights
                    </h2>
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:ml-6 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-emerald-300 before:to-transparent">
                      {itineraryDays.map((dayLine: string, i: number) => {
                        let title = "";
                        let details = dayLine.trim();

                        const dayMatch = dayLine.match(/^(Day\s*\d+)[:\-]?\s*(.*)$/i);
                        const timeMatch = dayLine.match(/^(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?)[:\-]?\s*(.*)$/i);

                        if (dayMatch) {
                          title = dayMatch[1].trim();
                          details = dayMatch[2].trim();
                        } else if (timeMatch) {
                          title = timeMatch[1].trim();
                          details = timeMatch[2].trim();
                        } else {
                           const prefixMatch = dayLine.match(/^([a-zA-Z][^:]*):\s*(.*)$/);
                           if (prefixMatch && prefixMatch[1].length <= 25) {
                             title = prefixMatch[1].trim();
                             details = prefixMatch[2].trim();
                           }
                        }

                        return (
                          <div key={i} className="relative flex items-start gap-6">
                            <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 bg-white rounded-full border-4 border-emerald-100 flex items-center justify-center relative z-10 shadow-sm">
                              <MapPin className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
                            </div>
                            <div className="pt-1.5 md:pt-2.5 flex-1 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                              {title && <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>}
                              <p className="text-slate-600 leading-relaxed text-sm md:text-base">{details}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Photo Gallery */}
                {allImages.length > 1 && (
                  <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                       <Camera className="w-6 h-6 text-emerald-500" />
                       Photo Gallery
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                       {allImages.map((img, idx) => (
                         <div key={idx} className="relative aspect-video rounded-xl overflow-hidden cursor-zoom-in hover:shadow-lg transition">
                            <Image
                              src={img}
                              alt={`${service.title} Gallery ${idx + 1}`}
                              fill
                              className="object-cover hover:scale-105 transition duration-500"
                            />
                         </div>
                       ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Sidebar */}
              <div className="space-y-8">
                <div className="sticky top-8 space-y-6">
                  {/* Booking Card */}
                  <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
                    <div className="mb-6">
                      <p className="text-slate-400 text-sm mb-1 uppercase tracking-widest font-bold">Total Price</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-bold text-white">${service.price.toLocaleString()}</span>
                        <span className="text-slate-400 font-medium">/ person</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-sm text-slate-300">
                        <Clock className="w-4 h-4 text-emerald-400" />
                        {service.durationDays || "Custom"} Days Experience
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-300">
                        <Share2 className="w-4 h-4 text-emerald-400" />
                        Shared or Private Groups
                      </div>
                    </div>
                  </div>

                  {/* Booking Form Component */}
                  <TrekBookingForm trekTitle={service.title} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Services in Same Category (Internal Linking) */}
        {relatedServices.length > 0 && (
          <section className="py-16 bg-white border-t border-slate-100">
            <div className="container mx-auto px-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-2">
                    More in {service.category.name}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Related {service.category.name} Packages
                  </h2>
                </div>
                <Link
                  href={`/services/${service.category.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:underline"
                >
                  All {service.category.name}
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedServices.map((rel) => {
                  const relImg = rel.images?.split("|")[0] || "/hero.png";
                  return (
                    <Link
                      key={rel.id}
                      href={`/services/${service.category.slug}/${rel.slug}`}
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
                          {rel.durationDays ? (
                            <p className="text-xs text-slate-500 mt-1.5">
                              {rel.durationDays} days
                            </p>
                          ) : null}
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
                          <span className="font-bold text-emerald-700 text-sm">
                            ${rel.price.toLocaleString()}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                            View Details <ChevronRight className="w-3.5 h-3.5" />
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
      </div>
    </PageLayout>
  );
}
