import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ReviewForm from "./ReviewForm";

export const metadata: Metadata = {
  title: "Customer Reviews & Trip Feedback | Touch Paradise Trekking",
  description:
    "Share your trekking experience with Touch Paradise in Nepal. Rate your Himalayan trip, tell your story, and help fellow travelers plan their adventure.",
  alternates: {
    canonical: "/reviews",
  },
};

export default function ReviewsPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
        <ReviewForm />
      </Suspense>

      {/* Traveler Review Info & Guidance Section (SEO & Helpful Context) */}
      <section className="bg-slate-900 border-t border-white/10 py-16 px-4 text-slate-300">
        <div className="container mx-auto max-w-4xl space-y-6">
          <div className="text-center space-y-3">
            <p className="text-emerald-400 font-bold uppercase tracking-widest text-xs">
              Verified Traveler Stories
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Why Your Himalayan Trek Review Matters
            </h2>
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Touch Paradise Trekking &amp; Expeditions has guided travelers from around the world
              across the Everest, Annapurna, Langtang, Manaslu, and Mustang regions since 2009.
              Honest feedback from past guests helps future hikers choose the right route, prepare
              for trail conditions, and recognize our dedicated Nepali guides and porters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 text-sm">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h3 className="font-bold text-white mb-2">What to Include</h3>
              <p className="text-slate-400 leading-relaxed text-xs sm:text-sm">
                Share the name of your trek or tour, the season you traveled, how your guide and
                team supported you on the trail, and any tips that would help first-time trekkers
                visiting Nepal.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h3 className="font-bold text-white mb-2">Authentic Moderation</h3>
              <p className="text-slate-400 leading-relaxed text-xs sm:text-sm">
                Every review is verified by our Kathmandu office before appearing on our website so
                prospective adventurers can rely on genuine stories and real trip photos from
                Touch Paradise travelers.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h3 className="font-bold text-white mb-2">Plan Your Next Trip</h3>
              <p className="text-slate-400 leading-relaxed text-xs sm:text-sm">
                Looking for your next Himalayan adventure? Browse our{" "}
                <Link href="/treks" className="text-emerald-400 font-semibold hover:underline">
                  Nepal trekking regions
                </Link>
                , explore{" "}
                <Link href="/services" className="text-emerald-400 font-semibold hover:underline">
                  adventure services
                </Link>
                , or{" "}
                <Link href="/contact" className="text-emerald-400 font-semibold hover:underline">
                  contact our team
                </Link>{" "}
                for a custom itinerary.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
