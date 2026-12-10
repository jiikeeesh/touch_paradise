import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";

const SocialIcon = ({ d, label, href, fill = false }: { d: string; label: string; href: string; fill?: boolean }) => (
  <a 
    href={href}
    target="_blank"
    rel="noopener noreferrer nofollow"
    aria-label={label}
    className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-emerald-600 hover:border-emerald-600 transition-all group"
  >
    <svg 
      viewBox="0 0 24 24" 
      fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"}
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="w-5 h-5 text-white"
    >
      <path d={d} />
    </svg>
  </a>
);

export const dynamic = "force-dynamic";

const Footer = async () => {
  // Fetch deterministic popular treks, regions, and service categories for strong internal linking
  let popularTreks: Array<{ id: string; title: string; slug: string; region: { slug: string } }> = [];
  let regions: Array<{ id: string; name: string; slug: string }> = [];
  let serviceCategories: Array<{ id: string; name: string; slug: string }> = [];

  try {
    const [fetchedTreks, fetchedRegions, fetchedCategories] = await Promise.all([
      prisma.trek.findMany({
        take: 6,
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          title: true,
          slug: true,
          region: { select: { slug: true } },
        },
      }),
      prisma.region.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      prisma.serviceCategory.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);

    popularTreks = fetchedTreks;
    regions = fetchedRegions;
    serviceCategories = fetchedCategories;
  } catch (error) {
    console.error("Error fetching footer links:", error);
  }

  return (
    <footer id="contact" className="bg-slate-950 text-white pt-24 pb-12 border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          {/* Brand Column */}
          <div className="space-y-8">
              <span className="font-bold text-2xl tracking-tight text-white">
                TOUCH <span className="text-emerald-500">PARADISE</span>
              </span>
            <p className="text-slate-400 leading-relaxed text-sm">
              Your gateway to the majestic Himalayas. Professional trekking 
              and expedition services with a focus on safety and sustainability.
            </p>
            <div className="flex gap-4">
              <SocialIcon 
                label="Facebook" 
                href="https://www.facebook.com/touchparadisenepal"
                d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" 
              />
              <a
                href="https://wa.me/9779841259682"
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-emerald-600 hover:border-emerald-600 transition-all group"
              >
                <MessageCircle className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-8">
            <h4 className="text-lg font-bold">Quick Links</h4>
            <ul className="space-y-4">
              {[
                { name: "Treks", href: "/treks" },
                { name: "Services", href: "/services" },
                { name: "About Us", href: "/about" },
                { name: "Our Guides", href: "/team" },
                { name: "Customer Reviews", href: "/reviews" },
                { name: "Contact", href: "/contact" },
              ].map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-emerald-400 transition-colors flex items-center gap-2 group">
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Treks */}
          <div className="space-y-8">
            <h4 className="text-lg font-bold">Popular Treks</h4>
            <ul className="space-y-4">
              {popularTreks.length > 0 ? (
                popularTreks.map((trek) => (
                  <li key={trek.id}>
                    <Link 
                      href={`/treks/${trek.region.slug}/${trek.slug}`} 
                      className="text-slate-400 hover:text-emerald-400 transition-colors"
                    >
                      {trek.title}
                    </Link>
                  </li>
                ))
              ) : (
                ["Everest Base Camp", "Annapurna Circuit", "Mardi Himal", "Gosaikunda Lake", "Langtang Valley"].map((trek) => (
                  <li key={trek}>
                    <Link href="/treks" className="text-slate-400 hover:text-emerald-400 transition-colors">
                      {trek}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <h4 className="text-lg font-bold">Contact Us</h4>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <MapPin className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                <span className="text-slate-400 text-sm leading-relaxed">
                  Balaju, Kathmandu, Nepal <br /> P.O. Box: 44600
                </span>
              </li>
              <li className="flex flex-col gap-3">
                <div className="flex gap-3 items-center">
                  <Phone className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span className="text-slate-400 text-sm">+977 9841259682</span>
                </div>
                <div className="flex gap-3 pl-8">
                  {/* WhatsApp button */}
                  <a
                    href="https://wa.me/9779841259682"
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold transition-all shadow-lg shadow-[#25D366]/20 hover:shadow-[#25D366]/40 hover:scale-105 active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                  {/* Call Now button */}
                  <a
                    href="tel:+9779841259682"
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/50 hover:bg-emerald-600 hover:border-emerald-600 text-emerald-400 hover:text-white text-xs font-semibold transition-all hover:scale-105 active:scale-95"
                  >
                    <Phone className="w-4 h-4" />
                    Call Now
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <Mail className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                <a
                  href="mailto:info@touchparadise.com.np"
                  className="text-slate-400 text-sm hover:text-emerald-400 transition-colors"
                >
                  info@touchparadise.com.np
                </a>
              </li>

            </ul>
          </div>
        </div>

        {/* Internal Link Directory: Regions & Service Categories */}
        {(regions.length > 0 || serviceCategories.length > 0) && (
          <div className="pt-10 pb-10 border-t border-white/5 space-y-6">
            {regions.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Trekking Regions in Nepal
                </h4>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {regions.map((region) => (
                    <Link
                      key={region.id}
                      href={`/treks/${region.slug}`}
                      className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
                    >
                      {region.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {serviceCategories.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Adventure Services
                </h4>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {serviceCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/services/${cat.slug}`}
                      className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Bottom */}
        <div className="pt-12 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6">
          <p className="text-slate-500 text-sm">
            © 2009 Touch Paradise Trekking & Expeditions Pvt. Ltd.
          </p>
          <div className="flex gap-8">
            <Link href="/about" className="text-slate-500 hover:text-white text-xs transition-colors">About Touch Paradise</Link>
            <Link href="/contact" className="text-slate-500 hover:text-white text-xs transition-colors">Booking &amp; Inquiries</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
