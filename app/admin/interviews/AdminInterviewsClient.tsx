"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  Calendar,
  Briefcase,
  GraduationCap,
  MessageSquare,
  Eye,
  UserPlus,
} from "lucide-react";
import DeleteInterviewButton from "./DeleteInterviewButton";
import DetailModal from "@/components/DetailModal";

export interface InterviewApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  experience: string;
  message: string;
  createdAt: Date | string;
}

interface AdminInterviewsClientProps {
  applications: InterviewApplication[];
  onImportToTeam?: (app: InterviewApplication) => void;
  onDeletedId?: (id: string) => void;
}

export default function AdminInterviewsClient({
  applications,
  onImportToTeam,
  onDeletedId,
}: AdminInterviewsClientProps) {
  const [items, setItems] = useState<InterviewApplication[]>(applications);
  const [selected, setSelected] = useState<InterviewApplication | null>(null);

  const handleRemoved = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (selected?.id === id) {
      setSelected(null);
    }
    onDeletedId?.(id);
  };

  if (items.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">
          No applications yet
        </h3>
        <p className="text-slate-500 text-sm">
          Candidates will appear here once they apply from the Team page.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.map((app) => (
          <div
            key={app.id}
            onClick={() => setSelected(app)}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-blue-200 transition-all duration-200 flex flex-col cursor-pointer group"
          >
            {/* Card Header */}
            <div className="p-5 pb-3 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-base flex-shrink-0 ring-4 ring-slate-100 group-hover:ring-blue-100 transition">
                  {app.name?.[0]?.toUpperCase() || "?"}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-base text-slate-900 truncate">
                    {app.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200/80 max-w-full truncate">
                    <Briefcase className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{app.position}</span>
                  </span>
                </div>
              </div>
              <div className="text-right text-[11px] text-slate-400 flex-shrink-0">
                <div className="inline-flex items-center gap-1 font-medium text-slate-500">
                  <Calendar className="w-3 h-3" />
                  {new Date(app.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div className="px-5 py-2 flex-1 space-y-3">
              <div
                className="space-y-1.5 text-xs text-slate-600"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="flex items-center gap-2 text-slate-700 font-medium">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">
                    {app.experience || "No experience details"}
                  </span>
                </p>
                <a
                  href={`mailto:${app.email}`}
                  className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition truncate"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{app.email}</span>
                </a>
                {app.phone && (
                  <a
                    href={`tel:${app.phone}`}
                    className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition truncate"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{app.phone}</span>
                  </a>
                )}
              </div>

              <div className="text-xs sm:text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                  <p className="line-clamp-3 leading-relaxed">{app.message}</p>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div
              className="px-4 py-3 mt-3 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl flex flex-wrap items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {onImportToTeam && (
                <button
                  type="button"
                  onClick={() => onImportToTeam(app)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Add to Team
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(app)}
                className="flex-1 inline-flex justify-center items-center gap-1.5 px-2.5 py-1.5 bg-white text-slate-700 text-xs font-bold rounded-lg border border-slate-200 hover:bg-slate-100 transition"
              >
                <Eye className="w-3.5 h-3.5" />
                View
              </button>
              <a
                href={`mailto:${app.email}`}
                className="flex-1 inline-flex justify-center items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-200/80 hover:bg-emerald-100 transition"
              >
                <Mail className="w-3.5 h-3.5" />
                Email
              </a>
              <a
                href={`tel:${app.phone}`}
                className="flex-1 inline-flex justify-center items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-200/80 hover:bg-blue-100 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>
              <DeleteInterviewButton
                id={app.id}
                onDeleted={() => handleRemoved(app.id)}
                className="px-2.5 py-1.5 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-200/80"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Candidate Application Detail Popup */}
      <DetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ""}
        subtitle={
          selected
            ? `Applied ${new Date(selected.createdAt).toLocaleString()}`
            : undefined
        }
        headerBadge={
          selected ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
              <Briefcase className="w-3 h-3" />
              {selected.position}
            </span>
          ) : undefined
        }
        footer={
          selected ? (
            <>
              {onImportToTeam && (
                <button
                  type="button"
                  onClick={() => {
                    const candidate = selected;
                    setSelected(null);
                    onImportToTeam(candidate);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Add to Team
                </button>
              )}
              <a
                href={`mailto:${selected.email}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 hover:bg-emerald-100 transition"
              >
                <Mail className="w-3.5 h-3.5" />
                Email Candidate
              </a>
              <a
                href={`tel:${selected.phone}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-100 hover:bg-blue-100 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>
              <DeleteInterviewButton
                id={selected.id}
                className="px-3.5 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100"
                onDeleted={() => handleRemoved(selected.id)}
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-100 transition text-xs"
              >
                Close
              </button>
            </>
          ) : undefined
        }
      >
        {selected && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <p className="text-slate-400 font-semibold uppercase tracking-wider mb-1">
                  Email
                </p>
                <a
                  href={`mailto:${selected.email}`}
                  className="text-slate-800 font-medium hover:text-emerald-600 break-all"
                >
                  {selected.email}
                </a>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <p className="text-slate-400 font-semibold uppercase tracking-wider mb-1">
                  Phone
                </p>
                <a
                  href={`tel:${selected.phone}`}
                  className="text-slate-800 font-medium hover:text-emerald-600"
                >
                  {selected.phone}
                </a>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <p className="text-slate-400 font-semibold uppercase tracking-wider mb-1">
                  Experience
                </p>
                <p className="text-slate-800 font-medium">
                  {selected.experience || "Not specified"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
                Motivation / Message
              </p>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                {selected.message}
              </div>
            </div>
          </>
        )}
      </DetailModal>
    </>
  );
}
