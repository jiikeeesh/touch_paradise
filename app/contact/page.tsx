import type { Metadata } from "next";
import Image from "next/image";
import PageLayout from "@/components/PageLayout";
import ContactForm from "./ContactForm";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Contact Us | Touch Paradise — Himalayan Adventures",
  description: "Get in touch with Touch Paradise for expert trekking advice in Nepal. Plan your Everest, Annapurna, or custom Himalayan expedition with our team.",
  alternates: {
    canonical: "/contact",
  },
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  let treks: string[] = ["Custom Trek", "Other / Not Sure"];
  
  try {
    const fetchedTreks = await prisma.trek.findMany({
      select: { title: true },
      orderBy: { title: 'asc' }
    });
    
    if (fetchedTreks.length > 0) {
      treks = [...fetchedTreks.map(t => t.title), "Custom Trek", "Other / Not Sure"];
    }
  } catch (error) {
    console.error("Failed to fetch treks for contact page:", error);
  }

  return (
    <PageLayout showPadding={false}>
      {/* Header */}
      <section className="relative py-24 bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/kathmandu.png"
            alt="Kathmandu Nepal"
            fill
            sizes="100vw"
            priority
            loading="eager"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60" />
        </div>
        <div className="container mx-auto px-4 relative z-10 text-white text-center">
          <p className="text-emerald-400 font-bold uppercase tracking-widest text-sm mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500">Get In Touch</p>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">Contact Us</h1>
          <p className="text-slate-300 max-w-xl mx-auto text-lg animate-in fade-in slide-in-from-bottom-6 duration-1000">
            Have a question or ready to book? Our team in Kathmandu is happy to help plan your perfect Himalayan adventure.
          </p>
        </div>
      </section>

      {/* Main Content (Interactive Form Section) */}
      <ContactForm treksList={treks} />

      {/* Planning & Booking FAQ (Helpful Info + SEO Content) */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <p className="text-emerald-600 font-bold uppercase tracking-widest text-xs mb-3">
              Before You Reach Out
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              Planning Your Nepal Trek — Quick Answers
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              Our Kathmandu team responds to every inquiry within 24 hours with a personalized
              itinerary, transparent cost breakdown, and seasonal trail advice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-2">
                Can you customize any trekking or tour itinerary?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Yes. Whether you want extra acclimatization days on Everest Base Camp, a private
                family trek in the Annapurna region, or a combined trekking and Chitwan wildlife
                safari, we build every schedule around your arrival dates, pace, and budget.
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-2">
                What permits and logistics does Touch Paradise handle?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                We take care of all Nepal trekking permits (National Park, Conservation Area, TIMS,
                and restricted-area permits), Tribhuvan International Airport pickup, domestic
                mountain flights, licensed local guides, insured porters, and teahouse bookings.
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-2">
                How far in advance should I book my Himalayan trek?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                For peak spring (March–May) and autumn (September–November) departures, we
                recommend reaching out 1 to 3 months in advance to secure the best Lukla flights
                and teahouse rooms. Last-minute private bookings are also welcome year-round.
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-2">
                Do you support solo travelers and small private groups?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Absolutely. Many of our guests travel solo with a dedicated guide or join small
                private departures with friends and family. Mention your preferred dates and group
                size in the form above and we will share tailored options right away.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
