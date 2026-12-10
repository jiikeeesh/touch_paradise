"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Mountain, Signal, ArrowUpRight } from "lucide-react";

export interface FeaturedTrekItem {
  title: string;
  description: string;
  image: string;
  duration: string;
  difficulty: string;
  altitude: string;
  price: string;
  slug: string;
  regionSlug: string;
}

const FeaturedTreks = ({ initialTreks = [] }: { initialTreks?: FeaturedTrekItem[] }) => {
  const [displayTreks, setDisplayTreks] = useState<FeaturedTrekItem[]>(initialTreks);
  const [isLoading, setIsLoading] = useState(initialTreks.length === 0);

  useEffect(() => {
    if (initialTreks.length > 0) return;
    const fetchTreks = async () => {
      try {
        const res = await fetch("/api/treks");
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            const selected = data.slice(0, 3).map((trek: {
              title: string;
              description: string;
              images?: string;
              durationDays?: number;
              difficulty: string;
              altitude: string;
              price?: number;
              slug: string;
              region?: { slug?: string };
            }) => ({
              title: trek.title,
              description: trek.description,
              image: trek.images ? trek.images.split("|")[0].trim() : "/everest.png",
              duration: `${trek.durationDays || 1} Days`,
              difficulty: trek.difficulty,
              altitude: trek.altitude,
              price: `$${trek.price || 0}`,
              slug: trek.slug,
              regionSlug: trek.region?.slug || "",
            }));
            setDisplayTreks(selected);
          }
        }
      } catch (err) {
        console.error("Error fetching treks", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTreks();
  }, [initialTreks.length]);

  return (
    <section id="treks" className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Handpicked <span className="text-emerald-600">Adventures</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              From legendary routes to hidden trails, our carefully curated trekking packages 
              offer the perfect balance of challenge, comfort, and cultural immersion.
            </p>
          </div>
          <Link href="/treks" className="text-emerald-600 font-bold flex items-center gap-2 border-b-2 border-emerald-600 pb-1 hover:text-emerald-700 hover:border-emerald-700 transition-all">
            View All Treks <ArrowUpRight className="w-5 h-5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-50 rounded-3xl h-[450px] animate-pulse" />
            ))}
          </div>
        ) : displayTreks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {displayTreks.map((trek, index) => {
            const trekLink = trek.slug && trek.regionSlug 
              ? `/treks/${trek.regionSlug}/${trek.slug}`
              : "/treks";

            return (
              <Link href={trekLink} key={trek.title} className="block h-full">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="group bg-slate-50 rounded-3xl overflow-hidden border border-slate-100 hover:shadow-2xl hover:shadow-emerald-900/5 transition-all h-full flex flex-col"
                >
                  <div className="relative h-64 overflow-hidden flex-shrink-0">
                    <Image
                      src={trek.image}
                      alt={trek.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      loading={index === 0 ? "eager" : "lazy"}
                      priority={index === 0}
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-xs font-bold text-slate-900 uppercase tracking-tighter">
                      Starting from {trek.price}
                    </div>
                  </div>
                  
                  <div className="p-8 flex flex-col flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-emerald-600 transition-colors">
                      {trek.title}
                    </h3>
                    <p className="text-slate-600 mb-6 line-clamp-2">
                      {trek.description}
                    </p>
                    
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 mt-auto">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="text-[10px] uppercase font-bold tracking-wider">Duration</span>
                        </div>
                        <span className="text-sm font-bold text-slate-800">{trek.duration}</span>
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Signal className="w-3.5 h-3.5" />
                          <span className="text-[10px] uppercase font-bold tracking-wider">Level</span>
                        </div>
                        <span className="text-sm font-bold text-slate-800">{trek.difficulty}</span>
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Mountain className="w-3.5 h-3.5" />
                          <span className="text-[10px] uppercase font-bold tracking-wider">Alt.</span>
                        </div>
                        <span className="text-sm font-bold text-slate-800">{trek.altitude}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            );
          })}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
            <Mountain className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No trekking packages found. Create some in the admin panel!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedTreks;
