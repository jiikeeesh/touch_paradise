"use client";

import { useState } from "react";
import type { ContactMessage } from "@prisma/client";
import {
  Mail,
  Phone,
  Calendar,
  Mountain,
  Eye,
  Sparkles,
  Compass,
  Briefcase,
  HelpCircle,
} from "lucide-react";
import DeleteMessageButton from "./DeleteMessageButton";
import DetailModal from "@/components/DetailModal";

export interface DesiredItemMeta {
  kind: "trek" | "service";
  region?: string;
  difficulty?: string;
  category?: string;
}

interface AdminMessagesClientProps {
  messages: ContactMessage[];
  trekMetaMap?: Record<string, DesiredItemMeta>;
}

interface TrekBadgeStyle {
  badgeClass: string;
  iconClass: string;
  accentClass: string;
  kind: "trek" | "service" | "custom" | "other" | "none";
  label: string;
  tooltip?: string;
}

const TREK_COLOR_PALETTE = [
  {
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
    iconClass: "text-sky-600",
    accentClass: "border-l-sky-500",
  },
  {
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    iconClass: "text-emerald-600",
    accentClass: "border-l-emerald-500",
  },
  {
    badgeClass: "bg-violet-100 text-violet-900 border-violet-300",
    iconClass: "text-violet-600",
    accentClass: "border-l-violet-500",
  },
  {
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    iconClass: "text-amber-600",
    accentClass: "border-l-amber-500",
  },
  {
    badgeClass: "bg-teal-100 text-teal-900 border-teal-300",
    iconClass: "text-teal-600",
    accentClass: "border-l-teal-500",
  },
  {
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
    iconClass: "text-indigo-600",
    accentClass: "border-l-indigo-500",
  },
  {
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    iconClass: "text-rose-600",
    accentClass: "border-l-rose-500",
  },
  {
    badgeClass: "bg-cyan-100 text-cyan-900 border-cyan-300",
    iconClass: "text-cyan-600",
    accentClass: "border-l-cyan-500",
  },
  {
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
    iconClass: "text-blue-600",
    accentClass: "border-l-blue-500",
  },
  {
    badgeClass: "bg-lime-100 text-lime-900 border-lime-300",
    iconClass: "text-lime-700",
    accentClass: "border-l-lime-500",
  },
] as const;

const SERVICE_COLOR_PALETTE = [
  {
    badgeClass: "bg-orange-100 text-orange-900 border-orange-300",
    iconClass: "text-orange-600",
    accentClass: "border-l-orange-500",
  },
  {
    badgeClass: "bg-pink-100 text-pink-900 border-pink-300",
    iconClass: "text-pink-600",
    accentClass: "border-l-pink-500",
  },
  {
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    iconClass: "text-amber-600",
    accentClass: "border-l-amber-500",
  },
] as const;

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getDesiredTrekStyle(
  trek: string | null | undefined,
  trekMetaMap?: Record<string, DesiredItemMeta>
): TrekBadgeStyle {
  const cleaned = trek?.trim();
  if (!cleaned) {
    return {
      badgeClass: "bg-slate-100 text-slate-600 border-slate-300",
      iconClass: "text-slate-500",
      accentClass: "border-l-slate-300",
      kind: "none",
      label: "Not specified",
    };
  }

  const normalized = cleaned.toLowerCase();

  if (normalized.includes("custom")) {
    return {
      badgeClass: "bg-fuchsia-100 text-fuchsia-900 border-fuchsia-300",
      iconClass: "text-fuchsia-600",
      accentClass: "border-l-fuchsia-500",
      kind: "custom",
      label: cleaned,
      tooltip: "Custom Trek Request",
    };
  }

  if (normalized.includes("other") || normalized.includes("not sure")) {
    return {
      badgeClass: "bg-stone-200/80 text-stone-800 border-stone-300",
      iconClass: "text-stone-600",
      accentClass: "border-l-stone-400",
      kind: "other",
      label: cleaned,
      tooltip: "General / Undecided Inquiry",
    };
  }

  const meta = trekMetaMap?.[normalized];

  if (meta?.kind === "service") {
    const palette =
      SERVICE_COLOR_PALETTE[hashString(normalized) % SERVICE_COLOR_PALETTE.length];
    return {
      ...palette,
      kind: "service",
      label: cleaned,
      tooltip: meta.category ? `Service • ${meta.category}` : "Service Inquiry",
    };
  }

  const palette =
    TREK_COLOR_PALETTE[hashString(normalized) % TREK_COLOR_PALETTE.length];
  const tooltipParts = [meta?.region, meta?.difficulty].filter(Boolean);

  return {
    ...palette,
    kind: "trek",
    label: cleaned,
    tooltip: tooltipParts.length > 0 ? tooltipParts.join(" • ") : cleaned,
  };
}

function DesiredTrekIcon({
  kind,
  className,
}: {
  kind: TrekBadgeStyle["kind"];
  className: string;
}) {
  switch (kind) {
    case "custom":
      return <Sparkles className={className} />;
    case "other":
      return <Compass className={className} />;
    case "service":
      return <Briefcase className={className} />;
    case "none":
      return <HelpCircle className={className} />;
    default:
      return <Mountain className={className} />;
  }
}

function buildReviewLink(msg: ContactMessage) {
  return `mailto:${msg.email}?subject=${encodeURIComponent(
    "We'd love to hear about your trip!"
  )}&body=${encodeURIComponent(
    `Hi ${msg.firstName},\n\nWe hope you had a great time on your ${
      msg.trek || "trek"
    }! We would love it if you could leave us a review:\n\nhttps://touchparadise.com.np/reviews?name=${encodeURIComponent(
      msg.firstName + " " + msg.lastName
    )}&email=${encodeURIComponent(msg.email)}&trip=${encodeURIComponent(
      msg.trek || ""
    )}\n\nThank you,\nTouch Paradise`
  )}`;
}

export default function AdminMessagesClient({
  messages,
  trekMetaMap,
}: AdminMessagesClientProps) {
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const selectedTrekStyle = selected
    ? getDesiredTrekStyle(selected.trek, trekMetaMap)
    : null;

  if (messages.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
          <Mail className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No messages yet</h3>
        <p className="text-slate-500">
          Incoming requests will appear here once users submit the contact form.
        </p>
      </div>
    );
  }

  return (
    <>
      <div>
        {/* Mobile View (Cards) */}
        <div className="md:hidden divide-y divide-slate-100">
          {messages.map((msg) => {
            const trekStyle = getDesiredTrekStyle(msg.trek, trekMetaMap);
            return (
            <div
              key={msg.id}
              onClick={() => setSelected(msg)}
              className={`p-5 space-y-4 cursor-pointer hover:bg-slate-50/70 transition border-l-4 ${trekStyle.accentClass}`}
            >
              {/* User Info & Date */}
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold flex-shrink-0">
                    {msg.firstName[0]}
                    {msg.lastName[0]}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">
                      {msg.firstName} {msg.lastName}
                    </p>
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      ID: {msg.id.substring(0, 8)}
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500 flex-shrink-0">
                  <div className="font-medium text-slate-700">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </div>
                  <div className="mt-0.5">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>

              {/* Desired Trek */}
              <div
                title={trekStyle.tooltip}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border shadow-xs ${trekStyle.badgeClass}`}
              >
                <DesiredTrekIcon
                  kind={trekStyle.kind}
                  className={`w-3.5 h-3.5 flex-shrink-0 ${trekStyle.iconClass}`}
                />
                {trekStyle.label}
              </div>

              {/* Message */}
              <div className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <p className="line-clamp-3">{msg.message}</p>
              </div>

              {/* Actions */}
              <div
                className="flex flex-wrap items-center gap-2 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelected(msg)}
                  className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition hover:bg-slate-200"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <a
                  href={`mailto:${msg.email}`}
                  className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 transition hover:bg-emerald-100"
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>
                <a
                  href={buildReviewLink(msg)}
                  className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-amber-50 text-amber-700 text-xs font-bold rounded-xl border border-amber-100 transition hover:bg-amber-100"
                  title="Ask for a review"
                >
                  Ask Review
                </a>
                {msg.phone && (
                  <a
                    href={`tel:${msg.phone}`}
                    className="flex-1 inline-flex justify-center items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-100 transition hover:bg-blue-100"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                )}
                <DeleteMessageButton
                  id={msg.id}
                  className="flex-1 justify-center rounded-xl px-3 py-2 border border-red-100 text-xs font-bold"
                  showText={true}
                />
              </div>
            </div>
            );
          })}
        </div>

        {/* Desktop View (Table) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 uppercase text-xs font-semibold text-slate-500 tracking-wider">
                <th className="p-5 w-1/4">User Info</th>
                <th className="p-5 w-1/5 whitespace-nowrap">Actions</th>
                <th className="p-5 w-1/6">Desired Trek</th>
                <th className="p-5 w-1/3">Message</th>
                <th className="p-5 whitespace-nowrap text-right pr-8">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {messages.map((msg) => {
                const trekStyle = getDesiredTrekStyle(msg.trek, trekMetaMap);
                return (
                <tr
                  key={msg.id}
                  onClick={() => setSelected(msg)}
                  className={`hover:bg-slate-50/80 transition duration-150 cursor-pointer border-l-4 ${trekStyle.accentClass}`}
                >
                  <td className="p-5 align-top">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold flex-shrink-0">
                        {msg.firstName[0]}
                        {msg.lastName[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">
                          {msg.firstName} {msg.lastName}
                        </p>
                        <p
                          className="text-xs text-slate-500 font-mono mt-1"
                          title={msg.id}
                        >
                          ID: {msg.id.substring(0, 8)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td
                    className="p-5 align-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setSelected(msg)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition shadow-sm border border-slate-200"
                        title="View Full Message"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Message
                      </button>
                      <a
                        href={`mailto:${msg.email}`}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg hover:bg-emerald-100 transition shadow-sm border border-emerald-100"
                        title="Send Email"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email User
                      </a>
                      <a
                        href={buildReviewLink(msg)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg hover:bg-amber-100 transition shadow-sm border border-amber-100"
                        title="Ask for a review"
                      >
                        Ask Review
                      </a>
                      {msg.phone && (
                        <a
                          href={`tel:${msg.phone}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg hover:bg-blue-100 transition shadow-sm border border-blue-100"
                          title="Call Number"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Call Number
                        </a>
                      )}
                      <hr className="border-slate-100 my-1" />
                      <DeleteMessageButton id={msg.id} />
                    </div>
                  </td>
                  <td className="p-5 align-top">
                    <div
                      title={trekStyle.tooltip}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-sm font-semibold rounded-full border shadow-xs ${trekStyle.badgeClass}`}
                    >
                      <DesiredTrekIcon
                        kind={trekStyle.kind}
                        className={`w-3.5 h-3.5 flex-shrink-0 ${trekStyle.iconClass}`}
                      />
                      {trekStyle.label}
                    </div>
                  </td>
                  <td className="p-5 text-sm text-slate-700 align-top">
                    <p className="line-clamp-4">{msg.message}</p>
                    <span className="inline-block mt-1.5 text-xs font-semibold text-emerald-600">
                      Click to read full message →
                    </span>
                  </td>
                  <td className="p-5 align-top text-sm text-slate-500 whitespace-nowrap text-right pr-8">
                    <div className="flex items-center justify-end gap-1.5 mb-1">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Detail Popup */}
      <DetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.firstName} ${selected.lastName}` : ""}
        subtitle={
          selected
            ? `ID: ${selected.id.substring(0, 8)} • Submitted ${new Date(
                selected.createdAt
              ).toLocaleString()}`
            : undefined
        }
        headerBadge={
          selectedTrekStyle ? (
            <span
              title={selectedTrekStyle.tooltip}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border ${selectedTrekStyle.badgeClass}`}
            >
              <DesiredTrekIcon
                kind={selectedTrekStyle.kind}
                className={`w-3 h-3 flex-shrink-0 ${selectedTrekStyle.iconClass}`}
              />
              {selectedTrekStyle.label}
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
                Email User
              </a>
              <a
                href={buildReviewLink(selected)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 text-amber-700 text-xs font-bold rounded-xl border border-amber-100 hover:bg-amber-100 transition"
              >
                Ask Review
              </a>
              {selected.phone && (
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-100 hover:bg-blue-100 transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
              )}
              <DeleteMessageButton
                id={selected.id}
                showText={true}
                className="px-3.5 py-2 rounded-xl border border-red-100 text-xs font-bold"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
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
                {selected.phone ? (
                  <a
                    href={`tel:${selected.phone}`}
                    className="text-slate-800 font-medium hover:text-emerald-600"
                  >
                    {selected.phone}
                  </a>
                ) : (
                  <span className="text-slate-400 italic">Not provided</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
                Message Content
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
