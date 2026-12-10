"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Settings,
  Briefcase,
  Loader2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Search,
  ArrowUpDown,
  X,
  ChevronsUpDown,
} from "lucide-react";
import { CategoryForm, ServiceForm } from "./ServiceForms";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  _count?: { services: number };
}

interface Service {
  id: string;
  title: string;
  slug: string;
  description: string;
  durationDays: number | null;
  price: number;
  itinerary: string;
  images: string;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
}

type ActiveForm =
  | { type: "new-category" }
  | { type: "edit-category"; category: Category }
  | { type: "new-service"; defaultCategoryId?: string }
  | { type: "edit-service"; service: Service }
  | null;

export default function AdminServicesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeForm, setActiveForm] = useState<ActiveForm>(null);
  const formPanelRef = useRef<HTMLDivElement>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: "category" | "service";
    id: string;
    name: string;
  } | null>(null);

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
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
      const [catRes, svcRes] = await Promise.all([
        fetch(`/api/service-categories?t=${ts}`),
        fetch(`/api/services?t=${ts}`),
      ]);
      if (!catRes.ok || !svcRes.ok) throw new Error("Failed to load data");
      const [catData, svcData] = await Promise.all([
        catRes.json(),
        svcRes.json(),
      ]);
      setCategories(catData);
      setServices(svcData);
    } catch {
      setError("Failed to load services and categories. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDeleteCategory = async (id: string) => {
    setDeletingId(id);
    try {
      await fetch(`/api/service-categories/${id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setServices((prev) => prev.filter((s) => s.categoryId !== id));
    } catch {
      setError("Failed to delete category.");
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const handleDeleteService = async (id: string) => {
    setDeletingId(id);
    try {
      await fetch(`/api/services/${id}`, { method: "DELETE" });
      setServices((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setError("Failed to delete service item.");
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const handleCategorySuccess = (category: Category) => {
    setCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === category.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = category;
        return next;
      }
      return [category, ...prev];
    });
    setActiveForm(null);
  };

  const handleServiceSuccess = (service: Service) => {
    setServices((prev) => {
      const idx = prev.findIndex((s) => s.id === service.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = service;
        return next;
      }
      return [service, ...prev];
    });
    if (service.categoryId) {
      setExpandedCategories((prev) => ({ ...prev, [service.categoryId]: true }));
    }
    setActiveForm(null);
    fetchAll();
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  // Group services by categoryId
  const servicesByCategory = useMemo(() => {
    const map = new Map<string, Service[]>();
    for (const s of services) {
      const list = map.get(s.categoryId) ?? [];
      list.push(s);
      map.set(s.categoryId, list);
    }
    for (const [key, list] of map.entries()) {
      list.sort((a, b) => {
        const cmp = a.title.localeCompare(b.title);
        return sortOrder === "asc" ? cmp : -cmp;
      });
      map.set(key, list);
    }
    return map;
  }, [services, sortOrder]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter & sort categories along with their visible services
  const visibleGroups = useMemo(() => {
    const sortedCategories = [...categories].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return sortedCategories
      .map((category) => {
        const categoryServices = servicesByCategory.get(category.id) ?? [];
        if (!normalizedQuery) {
          return {
            category,
            allCount: categoryServices.length,
            services: categoryServices,
          };
        }

        const categoryMatches =
          category.name.toLowerCase().includes(normalizedQuery) ||
          category.slug.toLowerCase().includes(normalizedQuery);

        const matchingServices = categoryServices.filter(
          (s) =>
            s.title.toLowerCase().includes(normalizedQuery) ||
            s.slug.toLowerCase().includes(normalizedQuery)
        );

        if (!categoryMatches && matchingServices.length === 0) {
          return null;
        }

        return {
          category,
          allCount: categoryServices.length,
          services: matchingServices.length > 0 ? matchingServices : categoryServices,
        };
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [categories, servicesByCategory, sortOrder, normalizedQuery]);

  const allExpanded =
    visibleGroups.length > 0 &&
    visibleGroups.every((g) => Boolean(expandedCategories[g.category.id]));

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedCategories({});
    } else {
      const next: Record<string, boolean> = {};
      for (const g of visibleGroups) {
        next[g.category.id] = true;
      }
      setExpandedCategories(next);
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
              Delete {confirmDelete.type === "category" ? "Category" : "Service"}?
            </h3>
            <p className="text-slate-500 text-center text-sm mb-6">
              <strong>&quot;{confirmDelete.name}&quot;</strong> will be permanently deleted.
              {confirmDelete.type === "category" &&
                " All services in this category will also be deleted."}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  confirmDelete.type === "category"
                    ? handleDeleteCategory(confirmDelete.id)
                    : handleDeleteService(confirmDelete.id)
                }
                disabled={deletingId === confirmDelete.id}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition disabled:opacity-60"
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

      {/* ─── Unified Service Categories & Items Card ────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Top Bar: Title + Search Above + Actions */}
        <div className="p-4 sm:p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <Settings className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base sm:text-lg">
                  Service Categories &amp; Items
                </h2>
                <p className="text-xs text-slate-500">
                  {categories.length} categor{categories.length !== 1 ? "ies" : "y"} &bull;{" "}
                  {services.length} service{services.length !== 1 ? "s" : ""} total
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveForm(
                    activeForm?.type === "new-category"
                      ? null
                      : { type: "new-category" }
                  );
                  scrollToForm();
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-emerald-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 sm:py-2 rounded-xl hover:bg-emerald-700 transition"
              >
                <Plus className="w-4 h-4" />
                Add Category
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveForm(
                    activeForm?.type === "new-service" && !activeForm.defaultCategoryId
                      ? null
                      : { type: "new-service" }
                  );
                  scrollToForm();
                }}
                disabled={categories.length === 0}
                title={
                  categories.length === 0
                    ? "Create a category first"
                    : "Add a new service"
                }
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 sm:py-2 rounded-xl hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
            </div>
          </div>

          {/* Search Bar + Sort + Expand/Collapse */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search categories or services..."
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
              activeForm.type === "edit-category"
                ? "bg-emerald-50/70"
                : activeForm.type === "edit-service"
                ? "bg-blue-50/70"
                : "bg-slate-50"
            }`}
          >
            {activeForm.type === "new-category" && (
              <>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">
                  New Category
                </p>
                <CategoryForm
                  key="new-category"
                  onSuccess={handleCategorySuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}

            {activeForm.type === "edit-category" && (
              <>
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">
                  Edit Category
                </p>
                <CategoryForm
                  key={activeForm.category.id}
                  initial={activeForm.category}
                  onSuccess={handleCategorySuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}

            {activeForm.type === "new-service" && (
              <>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">
                  New Service
                  {activeForm.defaultCategoryId && (
                    <span className="text-slate-500 font-semibold normal-case tracking-normal ml-2">
                      in{" "}
                      {categories.find((c) => c.id === activeForm.defaultCategoryId)
                        ?.name ?? ""}
                    </span>
                  )}
                </p>
                <ServiceForm
                  key={`new-service-${activeForm.defaultCategoryId ?? "any"}`}
                  defaultCategoryId={activeForm.defaultCategoryId}
                  categories={categories}
                  onSuccess={handleServiceSuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}

            {activeForm.type === "edit-service" && (
              <>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">
                  Edit Service
                </p>
                <ServiceForm
                  key={activeForm.service.id}
                  initial={activeForm.service}
                  categories={categories}
                  onSuccess={handleServiceSuccess}
                  onCancel={() => setActiveForm(null)}
                />
              </>
            )}
          </div>
        )}

        {/* Categories Accordion List */}
        {categories.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <Settings className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No categories yet. Add your first one above.</p>
          </div>
        ) : visibleGroups.length === 0 ? (
          <div className="py-16 px-4 text-center text-slate-400">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              No categories or services match &quot;{searchQuery}&quot;.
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
            {visibleGroups.map(({ category, allCount, services: categoryServices }) => {
              const isOpen =
                Boolean(normalizedQuery) || Boolean(expandedCategories[category.id]);
              return (
                <div key={category.id} className="bg-white">
                  {/* Category Row Header */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(category.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleCategory(category.id);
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
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            sizes="60px"
                            className="object-cover"
                          />
                        ) : (
                          <Settings className="w-5 h-5 text-slate-300" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-slate-900 truncate">
                            {category.name}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full flex-shrink-0">
                            <Briefcase className="w-3 h-3" />
                            {normalizedQuery && categoryServices.length !== allCount
                              ? `${categoryServices.length} of ${allCount}`
                              : `${allCount} service${allCount !== 1 ? "s" : ""}`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-mono truncate">
                          {category.slug}
                        </p>
                        {category.description && (
                          <p className="text-xs text-slate-500 mt-0.5 truncate max-w-md hidden sm:block">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right: Category Actions */}
                    <div
                      className="flex items-center justify-end gap-1.5 sm:gap-2 pl-10 sm:pl-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveForm({
                            type: "new-service",
                            defaultCategoryId: category.id,
                          });
                          scrollToForm();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-xs font-semibold transition"
                        title={`Add service to ${category.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Service</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveForm({ type: "edit-category", category });
                          scrollToForm();
                        }}
                        className="p-2 rounded-lg hover:bg-emerald-100/70 text-slate-500 hover:text-emerald-700 transition"
                        title="Edit Category"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: "category",
                            id: category.id,
                            name: category.name,
                          })
                        }
                        className="p-2 rounded-lg hover:bg-red-50 text-slate-500 hover:text-red-600 transition"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Category Dropdown: Services List */}
                  {isOpen && (
                    <div className="bg-slate-50/80 border-t border-slate-100 px-3 sm:px-6 py-3 sm:pl-14">
                      {categoryServices.length === 0 ? (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-4 px-4 rounded-xl border border-dashed border-slate-200 bg-white text-center sm:text-left">
                          <p className="text-xs text-slate-500">
                            No services in <strong>{category.name}</strong> yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveForm({
                                type: "new-service",
                                defaultCategoryId: category.id,
                              });
                              scrollToForm();
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add First Service
                          </button>
                        </div>
                      ) : (
                        <div className="bg-white rounded-xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                          {categoryServices.map((svc) => {
                            const firstImg = svc.images?.split("|")[0];
                            return (
                              <div
                                key={svc.id}
                                className="flex flex-col sm:flex-row sm:items-center gap-3 px-3.5 sm:px-4 py-3 hover:bg-slate-50/80 transition"
                              >
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <div className="relative w-12 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 flex items-center justify-center">
                                    {firstImg ? (
                                      <Image
                                        src={firstImg}
                                        alt={svc.title}
                                        fill
                                        sizes="50px"
                                        className="object-cover"
                                      />
                                    ) : (
                                      <Briefcase className="w-4 h-4 text-slate-300" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm text-slate-900 truncate">
                                      {svc.title}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                      {svc.durationDays ? (
                                        <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                          {svc.durationDays}d
                                        </span>
                                      ) : null}
                                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                        ${svc.price.toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveForm({
                                        type: "edit-service",
                                        service: svc,
                                      });
                                      scrollToForm();
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:p-2 rounded-lg bg-slate-50 sm:bg-transparent hover:bg-emerald-50 text-slate-600 sm:text-slate-400 hover:text-emerald-600 text-xs font-medium transition"
                                    title="Edit Service"
                                  >
                                    <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    <span className="sm:hidden">Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDelete({
                                        type: "service",
                                        id: svc.id,
                                        name: svc.title,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:p-2 rounded-lg bg-red-50/70 sm:bg-transparent hover:bg-red-50 text-red-600 sm:text-slate-400 hover:text-red-600 text-xs font-medium transition"
                                    title="Delete Service"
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
