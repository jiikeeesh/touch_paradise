"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Mountain,
  MapPin,
  Loader2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Search,
  ArrowUpDown,
  X,
  ChevronsUpDown,
} from "lucide-react";
import { RegionForm, TrekForm } from "./TrekForms";

interface Region {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  _count?: { treks: number };
}

interface Trek {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  durationDays: number;
  price: number;
  altitude: string;
  season: string;
  itinerary: string;
  highlights: string | null;
  images: string;
  regionId: string;
  region?: { id: string; name: string; slug: string };
}

type ActiveForm =
  | { type: "new-region" }
  | { type: "edit-region"; region: Region }
  | { type: "new-trek"; defaultRegionId?: string }
  | { type: "edit-trek"; trek: Trek }
  | null;

const difficultyColor: Record<string, string> = {
  Easy: "bg-green-100 text-green-700",
  Moderate: "bg-amber-100 text-amber-700",
  "Moderate–Hard": "bg-orange-100 text-orange-700",
  Hard: "bg-red-100 text-red-700",
};

export default function AdminTreksClient() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [treks, setTreks] = useState<Trek[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeForm, setActiveForm] = useState<ActiveForm>(null);
  const formPanelRef = useRef<HTMLDivElement>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: "region" | "trek";
    id: string;
    name: string;
  } | null>(null);

  const [expandedRegions, setExpandedRegions] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const scrollToForm = () => {
    setTimeout(() => {
      formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const ts = Date.now();
      const [regRes, trekRes] = await Promise.all([
        fetch(`/api/regions?t=${ts}`),
        fetch(`/api/treks?t=${ts}`),
      ]);
      if (!regRes.ok || !trekRes.ok) throw new Error("Failed to load data");
      const [regData, trekData] = await Promise.all([
        regRes.json(),
        trekRes.json(),
      ]);
      setRegions(regData);
      setTreks(trekData);
    } catch {
      setError("Failed to load regions and treks. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDeleteRegion = async (id: string) => {
    setDeletingId(id);
    try {
      await fetch(`/api/regions/${id}`, { method: "DELETE" });
      setRegions((prev) => prev.filter((r) => r.id !== id));
      setTreks((prev) => prev.filter((t) => t.regionId !== id));
    } catch {
      setError("Failed to delete region.");
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const handleDeleteTrek = async (id: string) => {
    setDeletingId(id);
    try {
      await fetch(`/api/treks/${id}`, { method: "DELETE" });
      setTreks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError("Failed to delete trek.");
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const handleRegionSuccess = (region: Region) => {
    setRegions((prev) => {
      const idx = prev.findIndex((r) => r.id === region.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = region;
        return next;
      }
      return [region, ...prev];
    });
    setActiveForm(null);
  };

  const handleTrekSuccess = (trek: Trek) => {
    setTreks((prev) => {
      const idx = prev.findIndex((t) => t.id === trek.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = trek;
        return next;
      }
      return [trek, ...prev];
    });
    if (trek.regionId) {
      setExpandedRegions((prev) => ({ ...prev, [trek.regionId]: true }));
    }
    setActiveForm(null);
    fetchAll();
  };

  const toggleRegion = (regionId: string) => {
    setExpandedRegions((prev) => ({
      ...prev,
      [regionId]: !prev[regionId],
    }));
  };

  // Group treks by regionId
  const treksByRegion = useMemo(() => {
    const map = new Map<string, Trek[]>();
    for (const t of treks) {
      const list = map.get(t.regionId) ?? [];
      list.push(t);
      map.set(t.regionId, list);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => {
        const cmp = a.title.localeCompare(b.title);
        return sortOrder === "asc" ? cmp : -cmp;
      });
      map.set(key, list);
    }
    return map;
  }, [treks, sortOrder]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter & sort regions along with their visible treks
  const visibleGroups = useMemo(() => {
    const sortedRegions = [...regions].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return sortedRegions
      .map((region) => {
        const regionTreks = treksByRegion.get(region.id) ?? [];
        if (!normalizedQuery) {
          return {
            region,
            allCount: regionTreks.length,
            treks: regionTreks,
            matchedBySearch: false,
          };
        }

        const regionMatches =
          region.name.toLowerCase().includes(normalizedQuery) ||
          region.slug.toLowerCase().includes(normalizedQuery);

        const matchingTreks = regionTreks.filter(
          (t) =>
            t.title.toLowerCase().includes(normalizedQuery) ||
            t.slug.toLowerCase().includes(normalizedQuery) ||
            t.difficulty.toLowerCase().includes(normalizedQuery) ||
            (t.altitude && t.altitude.toLowerCase().includes(normalizedQuery))
        );

        if (!regionMatches && matchingTreks.length === 0) {
          return null;
        }

        return {
          region,
          allCount: regionTreks.length,
          treks: matchingTreks.length > 0 ? matchingTreks : regionTreks,
          matchedBySearch: true,
        };
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [regions, treksByRegion, sortOrder, normalizedQuery]);

  const allExpanded =
    visibleGroups.length > 0 &&
    visibleGroups.every((g) => Boolean(expandedRegions[g.region.id]));

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedRegions({});
    } else {
      const next: Record<string, boolean> = {};
      for (const g of visibleGroups) {
        next[g.region.id] = true;
      }
      setExpandedRegions(next);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* ─── Confirm Delete Dialog ─────────────────────────────── */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-sm w-full">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center mb-2">
              Delete {confirmDelete.type === "region" ? "Region" : "Trek"}?
            </h3>
            <p className="text-slate-500 text-center text-sm mb-6">
              <strong>&quot;{confirmDelete.name}&quot;</strong> will be permanently deleted.
              {confirmDelete.type === "region" &&
                " All treks in this region will also be deleted."}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (confirmDelete.type === "region")
                    handleDeleteRegion(confirmDelete.id);
                  else handleDeleteTrek(confirmDelete.id);
                }}
                disabled={deletingId === confirmDelete.id}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition disabled:opacity-60"
              >
                {deletingId === confirmDelete.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Unified Regions & Treks Card ──────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Top Bar: Title + Search Above + Actions */}
        <div className="p-4 sm:p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base sm:text-lg">
                  Regions &amp; Treks
                </h2>
                <p className="text-xs text-slate-500">
                  {regions.length} region{regions.length !== 1 ? "s" : ""} &bull;{" "}
                  {treks.length} trek{treks.length !== 1 ? "s" : ""} total
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveForm(
                    activeForm?.type === "new-region" ? null : { type: "new-region" }
                  );
                  scrollToForm();
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-emerald-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 sm:py-2 rounded-xl hover:bg-emerald-700 transition"
              >
                <Plus className="w-4 h-4" />
                Add Region
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveForm(
                    activeForm?.type === "new-trek" && !activeForm.defaultRegionId
                      ? null
                      : { type: "new-trek" }
                  );
                  scrollToForm();
                }}
                disabled={regions.length === 0}
                title={regions.length === 0 ? "Create a region first" : "Add a new trek"}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 sm:py-2 rounded-xl hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                Add Trek
              </button>
            </div>
          </div>

          {/* Search Bar + Sort + Expand/Collapse */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search regions or treks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                title={`Sort ${sortOrder === "asc" ? "Descending" : "Ascending"}`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>{sortOrder === "asc" ? "A–Z" : "Z–A"}</span>
              </button>

              {!normalizedQuery && visibleGroups.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleAll}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                >
                  <ChevronsUpDown className="w-3.5 h-3.5" />
                  <span>{allExpanded ? "Collapse All" : "Expand All"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Inline Add / Edit Form Panel */}
        {activeForm && (
          <div
            ref={formPanelRef}
            className={`px-4 sm:px-6 py-5 border-b border-slate-200 ${
              activeForm.type === "edit-region"
                ? "bg-emerald-50/70"
                : activeForm.type === "edit-trek"
                ? "bg-blue-50/70"
                : "bg-slate-50"
            }`}
          >
            {activeForm.type === "new-region" && (
              <>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">
                  New Region
                </p>
                <RegionForm
                  key="new-region"
                  onSuccess={handleRegionSuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}

            {activeForm.type === "edit-region" && (
              <>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">
                  Edit Region
                </p>
                <RegionForm
                  key={activeForm.region.id}
                  initial={activeForm.region}
                  onSuccess={handleRegionSuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}

            {activeForm.type === "new-trek" && (
              <>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">
                  New Trek
                  {activeForm.defaultRegionId && (
                    <span className="text-slate-500 font-semibold normal-case tracking-normal ml-2">
                      in{" "}
                      {regions.find((r) => r.id === activeForm.defaultRegionId)?.name ??
                        ""}
                    </span>
                  )}
                </p>
                <TrekForm
                  key={`new-trek-${activeForm.defaultRegionId ?? "any"}`}
                  defaultRegionId={activeForm.defaultRegionId}
                  regions={regions}
                  onSuccess={handleTrekSuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}

            {activeForm.type === "edit-trek" && (
              <>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">
                  Edit Trek
                </p>
                <TrekForm
                  key={activeForm.trek.id}
                  initial={activeForm.trek}
                  regions={regions}
                  onSuccess={handleTrekSuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}
          </div>
        )}

        {/* Regions Accordion List */}
        {regions.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No regions yet. Add your first one above.</p>
          </div>
        ) : visibleGroups.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              No regions or treks match &quot;{searchQuery}&quot;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-3 text-xs font-semibold text-emerald-600 hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleGroups.map(({ region, allCount, treks: regionTreks }) => {
              const isOpen = Boolean(normalizedQuery) || Boolean(expandedRegions[region.id]);
              return (
                <div key={region.id} className="bg-white">
                  {/* Region Row Header */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onClick={() => toggleRegion(region.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleRegion(region.id);
                      }
                    }}
                    className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-4 sm:px-6 py-4 cursor-pointer transition select-none ${
                      isOpen ? "bg-emerald-50/40" : "hover:bg-slate-50"
                    }`}
                  >
                    {/* Left: Chevron + Thumbnail + Info */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition ${
                          isOpen
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>

                      <div className="relative w-12 h-10 sm:w-14 sm:h-12 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 flex items-center justify-center">
                        {region.image ? (
                          <Image
                            src={region.image}
                            alt={region.name}
                            fill
                            sizes="60px"
                            className="object-cover"
                          />
                        ) : (
                          <MapPin className="w-5 h-5 text-slate-300" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-slate-900 truncate">
                            {region.name}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full flex-shrink-0">
                            <Mountain className="w-3 h-3" />
                            {normalizedQuery && regionTreks.length !== allCount
                              ? `${regionTreks.length} of ${allCount}`
                              : `${allCount} trek${allCount !== 1 ? "s" : ""}`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono truncate">
                          {region.slug}
                        </p>
                        {region.description && (
                          <p className="text-xs text-slate-500 mt-0.5 truncate max-w-md hidden sm:block">
                            {region.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right: Region Actions */}
                    <div
                      className="flex items-center justify-end gap-1.5 sm:gap-2 pl-10 sm:pl-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveForm({ type: "new-trek", defaultRegionId: region.id });
                          scrollToForm();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-xs font-semibold transition"
                        title={`Add trek to ${region.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Trek</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveForm({ type: "edit-region", region });
                          scrollToForm();
                        }}
                        className="p-2 rounded-lg hover:bg-emerald-100/70 text-slate-500 hover:text-emerald-700 transition"
                        title="Edit Region"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: "region",
                            id: region.id,
                            name: region.name,
                          })
                        }
                        className="p-2 rounded-lg hover:bg-red-50 text-slate-500 hover:text-red-600 transition"
                        title="Delete Region"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Region Dropdown: Treks List */}
                  {isOpen && (
                    <div className="bg-slate-50/80 border-t border-slate-100 px-3 sm:px-6 py-3 sm:pl-14">
                      {regionTreks.length === 0 ? (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-4 px-4 rounded-xl border border-dashed border-slate-200 bg-white text-center sm:text-left">
                          <p className="text-xs text-slate-500">
                            No treks in <strong>{region.name}</strong> yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveForm({
                                type: "new-trek",
                                defaultRegionId: region.id,
                              });
                              scrollToForm();
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add First Trek
                          </button>
                        </div>
                      ) : (
                        <div className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                          {regionTreks.map((trek) => {
                            const firstImg = trek.images?.split("|")[0];
                            return (
                              <div
                                key={trek.id}
                                className="flex flex-col sm:flex-row sm:items-center gap-3 px-3.5 sm:px-4 py-3 hover:bg-slate-50/80 transition"
                              >
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <div className="relative w-12 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 flex items-center justify-center">
                                    {firstImg ? (
                                      <Image
                                        src={firstImg}
                                        alt={trek.title}
                                        fill
                                        sizes="50px"
                                        className="object-cover"
                                      />
                                    ) : (
                                      <Mountain className="w-4 h-4 text-slate-300" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm text-slate-900 truncate">
                                      {trek.title}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                      <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                          difficultyColor[trek.difficulty] ??
                                          "bg-slate-100 text-slate-600"
                                        }`}
                                      >
                                        {trek.difficulty}
                                      </span>
                                      <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                        {trek.durationDays}d
                                      </span>
                                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                        ${trek.price.toLocaleString()}
                                      </span>
                                      {trek.altitude && (
                                        <span className="text-[11px] text-slate-500 hidden xs:inline">
                                          {trek.altitude}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveForm({ type: "edit-trek", trek });
                                      scrollToForm();
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:p-2 rounded-lg bg-slate-50 sm:bg-transparent hover:bg-emerald-50 text-slate-600 sm:text-slate-400 hover:text-emerald-600 text-xs font-medium transition"
                                    title="Edit Trek"
                                  >
                                    <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    <span className="sm:hidden">Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDelete({
                                        type: "trek",
                                        id: trek.id,
                                        name: trek.title,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:p-2 rounded-lg bg-red-50/70 sm:bg-transparent hover:bg-red-50 text-red-600 sm:text-slate-400 hover:text-red-600 text-xs font-medium transition"
                                    title="Delete Trek"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    <span className="sm:hidden">Delete</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
