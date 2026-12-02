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
  createdAt: Date;
}

interface AdminInterviewsClientProps {
  applications: InterviewApplication[];
}

export default function AdminInterviewsClient({
  applications,
}: AdminInterviewsClientProps) {
  const [selected, setSelected] = useState<InterviewApplication | null>(null);

  if (applications.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">
          No applications yet
        </h3>
        <p className="text-slate-500">
          Candidates will appear here once they apply from the Team page.
        </p>
      </div>
    );
  }

  return (
    <>
      <div>
        {/* Mobile View (Cards) */}
        <div className="md:hidden divide-y divide-slate-100">
          {applications.map((app) => (
            <div
              key={app.id}
              onClick={() => setSelected(app)}
              className="p-5 space-y-4 cursor-pointer hover:bg-slate-50/70 transition"
            >
              {/* Candidate Info & Date */}
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                    {app.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{app.name}</p>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-1">
                      <GraduationCap className="w-4 h-4 text-slate-400" />
                      {app.experience || "No experience details"}
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500 flex-shrink-0">
                  <div className="font-medium text-slate-700">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </div>
                  <div className="mt-0.5">
                    {new Date(app.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>

              {/* Role & Motivation */}
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 mb-2">
                  <Briefcase className="w-3.5 h-3.5" />
                  {app.position}
                </div>
                <div className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100 mt-2">
                  <div className="flex gap-2">
                    <MessageSquare className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                    <p className="line-clamp-3">{app.message}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div
                className="flex flex-col gap-2 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(app)}
                    className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition hover:bg-slate-200"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <a
                    href={`mailto:${app.email}`}
                    className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 transition hover:bg-emerald-100"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </a>
                  <a
                    href={`tel:${app.phone}`}
                    className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-100 transition hover:bg-blue-100"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                </div>
                <DeleteInterviewButton
                  id={app.id}
                  className="w-full flex-1 px-3 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl shadow-sm border border-red-100 justify-center"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View (Table) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 uppercase text-xs font-semibold text-slate-500 tracking-wider">
                <th className="p-5 w-1/4">Candidate Info</th>
                <th className="p-5 w-1/4">Role & Experience</th>
                <th className="p-5 w-1/3">Motivation / Message</th>
                <th className="p-5 whitespace-nowrap text-right pr-8">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr
                  key={app.id}
                  onClick={() => setSelected(app)}
                  className="hover:bg-slate-50/80 transition duration-150 cursor-pointer"
                >
                  <td className="p-5 align-top">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold flex-shrink-0">
                        {app.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{app.name}</p>
                        <div
                          className="flex flex-col gap-1 mt-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={`mailto:${app.email}`}
                            className="text-xs text-slate-500 hover:text-emerald-600 flex items-center gap-1"
                          >
                            <Mail className="w-3 h-3" />
                            {app.email}
                          </a>
                          <a
                            href={`tel:${app.phone}`}
                            className="text-xs text-slate-500 hover:text-emerald-600 flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" />
                            {app.phone}
                          </a>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td
                    className="p-5 align-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-col gap-3 items-start">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 mb-2">
                          <Briefcase className="w-3.5 h-3.5" />
                          {app.position}
                        </div>
                        <p className="text-sm text-slate-600 flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-slate-400" />
                          {app.experience || "No experience details"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(app)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition shadow-sm border border-slate-200"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        <DeleteInterviewButton id={app.id} />
                      </div>
                    </div>
                  </td>
                  <td className="p-5 text-sm text-slate-700 align-top">
                    <div className="flex gap-2">
                      <MessageSquare className="w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="line-clamp-4">{app.message}</p>
                        <span className="inline-block mt-1.5 text-xs font-semibold text-emerald-600">
                          Click to read full application →
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-5 align-top text-sm text-slate-500 whitespace-nowrap text-right pr-8">
                    <div className="flex items-center justify-end gap-1.5 mb-1">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {new Date(app.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs">
                      {new Date(app.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
              <Briefcase className="w-3 h-3" />
              {selected.position}
            </span>
          ) : undefined
        }
        footer={
          selected ? (
            <>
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
                onDeleted={() => setSelected(null)}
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
