"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { X, Upload, Loader2, Plus, Edit2, Trash2, Users, Images, ChevronDown, ChevronUp, Eye, ClipboardList } from "lucide-react";
import { createTeamMember, updateTeamMember, deleteTeamMember } from "@/app/actions/team";
import { R2PhotoPicker } from "@/components/R2PhotoPicker";
import ActionDropdown from "@/components/ActionDropdown";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import DetailModal from "@/components/DetailModal";
import AdminInterviewsClient, {
  type InterviewApplication,
} from "@/app/admin/interviews/AdminInterviewsClient";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  order: number;
}

const inputCls =
  "w-full border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500";
const textareaCls =
  "w-full border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none";

export default function TeamManagementClient({ 
  initialMembers, 
  interviews = [] 
}: { 
  initialMembers: TeamMember[],
  interviews?: InterviewApplication[]
}) {
  const [members, setMembers] = useState(initialMembers);
  const [interviewList, setInterviewList] = useState<InterviewApplication[]>(interviews);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [showMembers, setShowMembers] = useState(true);
  const [showInterviews, setShowInterviews] = useState(true);
  const formContainerRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [order, setOrder] = useState("0");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setName("");
    setRole("");
    setBio("");
    setImage("");
    setOrder("0");
    setEditingMember(null);
    setIsAdding(false);
    setError("");
  };

  const startEdit = (member: TeamMember) => {
    setEditingMember(member);
    setName(member.name);
    setRole(member.role);
    setBio(member.bio);
    setImage(member.image);
    setOrder(String(member.order));
    setIsAdding(true);
    setTimeout(() => {
      formContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const handleImportCandidate = (candidate: InterviewApplication) => {
    setEditingMember(null);
    setName(candidate.name);
    setRole(candidate.position);
    setBio(
      candidate.experience
        ? `Experience: ${candidate.experience}\n\n${candidate.message}`
        : candidate.message
    );
    setImage("");
    setOrder(String(members.length));
    setError("");
    setIsAdding(true);
    setTimeout(() => {
      formContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/media", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      const blob = await res.json();
      setImage(blob.url);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const data = { name, role, bio, image, order: Number(order) };

    try {
      if (editingMember) {
        const res = await updateTeamMember(editingMember.id, data);
        if (res.success && res.member) {
          setMembers(members.map((m) => (m.id === editingMember.id ? (res.member as TeamMember) : m)));
          resetForm();
        } else {
          throw new Error(res.error || "Failed to update member");
        }
      } else {
        const res = await createTeamMember(data);
        if (res.success && res.member) {
          setMembers([...members, res.member as TeamMember]);
          resetForm();
        } else {
          throw new Error(res.error || "Failed to create member");
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteTeamMember(deleteTarget.id);
      if (res.success) {
        setMembers(members.filter((m) => m.id !== deleteTarget.id));
        setDeleteTarget(null);
      } else {
        throw new Error(res.error || "Failed to delete");
      }
    } catch (e: unknown) {
      setDeleteError(e instanceof Error ? e.message : "Failed to delete team member");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Button / Form */}
      <div ref={formContainerRef} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
        {!isAdding ? (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20"
          >
            <Plus className="w-5 h-5" />
            Add New Member
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-slate-900">
                {editingMember ? "Edit Team Member" : "Add New Team Member"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {!editingMember && interviewList.length > 0 && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mb-6">
                <label className="block text-sm font-bold text-blue-900 mb-2">
                  Import from Interview Application (Optional)
                </label>
                <select 
                  className="w-full border border-blue-200 bg-white text-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(e) => {
                    const selected = interviewList.find(i => i.id === e.target.value);
                    if (selected) {
                      setName(selected.name);
                      setRole(selected.position);
                      // Optional: prefill bio
                      setBio(`Experience: ${selected.experience}\n\n${selected.message}`);
                    }
                  }}
                >
                  <option value="">-- Select a candidate --</option>
                  {interviewList.map(interview => (
                    <option key={interview.id} value={interview.id}>
                      {interview.name} - {interview.position}
                    </option>
                  ))}
                </select>
              </div>
            )}


            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Full Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kamal Raj Sadaula"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Role/Position *
                </label>
                <input
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Lead Expedition Guide"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Short Bio *
              </label>
              <textarea
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                placeholder="Brief description of experience, specialties, etc."
                className={textareaCls}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Display Order
                </label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Profile Photo *
                </label>
                <div className="flex items-start gap-4 flex-wrap">
                  {image && (
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200">
                      <Image src={image} alt="Profile" fill sizes="96px" className="object-cover" />
                      <button
                        type="button"
                        onClick={() => setImage("")}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  {/* Upload new */}
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 hover:border-emerald-500 hover:text-emerald-600 transition disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                    ) : (
                      <Upload className="w-6 h-6" />
                    )}
                    <span className="text-[10px] mt-2 font-bold uppercase tracking-wider">
                      {uploading ? "Uploading" : "Upload"}
                    </span>
                  </button>
                  {/* Choose existing */}
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    disabled={uploading}
                    className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 hover:border-emerald-500 hover:text-emerald-600 transition disabled:opacity-50"
                  >
                    <Images className="w-6 h-6" />
                    <span className="text-[10px] mt-2 font-bold uppercase tracking-wider">Choose</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f);
                    }}
                  />
                </div>
                {pickerOpen && (
                  <R2PhotoPicker
                    attachedUrls={image ? [image] : []}
                    onSelect={(urls) => {
                      if (urls[0]) setImage(urls[0]);
                      setPickerOpen(false);
                    }}
                    onClose={() => setPickerOpen(false)}
                  />
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-emerald-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-emerald-700 transition disabled:opacity-60 shadow-lg shadow-emerald-600/20"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    {editingMember ? "Update Member" : "Add Member"}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Members Cards */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Current Team Members ({members.length})
          </h2>
          <button
            onClick={() => setShowMembers((v) => !v)}
            className="p-2 rounded-xl hover:bg-slate-200 transition text-slate-400"
          >
            {showMembers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showMembers && (
          members.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <Users className="w-8 h-8" />
              </div>
              <p className="text-slate-500">No team members added yet.</p>
            </div>
          ) : (
            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...members]
                .sort((a, b) => a.order - b.order)
                .map((member) => (
                  <div
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all duration-200 flex flex-col cursor-pointer group"
                  >
                    {/* Card Header */}
                    <div className="p-5 pb-3 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 ring-4 ring-slate-100 group-hover:ring-emerald-100 transition">
                          <Image
                            src={member.image || "/trekkers.png"}
                            alt={member.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-base text-slate-900 truncate">
                            {member.name}
                          </h3>
                          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold text-xs truncate max-w-full">
                            {member.role}
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                        <ActionDropdown>
                          <button
                            onClick={() => setSelectedMember(member)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-lg transition-colors text-left"
                            title="View"
                          >
                            <Eye className="w-4 h-4" /> View
                          </button>
                          <button
                            onClick={() => startEdit(member)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors text-left"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" /> Edit
                          </button>
                          <button
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(member);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors text-left"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" /> Delete
                          </button>
                        </ActionDropdown>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="px-5 py-2 flex-1">
                      <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">
                        {member.bio}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div
                      className="px-5 py-3 mt-3 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl flex items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-[11px] font-bold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        Order: {member.order}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedMember(member)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(member)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-100/70 transition"
                          title="Edit Member"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(member);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                          title="Delete Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )
        )}
      </div>

      {/* Interview Applications Cards */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            Interview Applications ({interviewList.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowInterviews((v) => !v)}
            className="p-2 rounded-xl hover:bg-slate-200 transition text-slate-400"
          >
            {showInterviews ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showInterviews && (
          <AdminInterviewsClient
            applications={interviewList}
            onImportToTeam={handleImportCandidate}
            onDeletedId={(id) =>
              setInterviewList((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Team Member?"
        itemName={deleteTarget?.name}
        description="This will permanently remove this team member."
        deleting={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <DetailModal
        open={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.name || ""}
        subtitle={selectedMember ? `${selectedMember.role} • Order: ${selectedMember.order}` : undefined}
        footer={
          selectedMember ? (
            <>
              <button
                type="button"
                onClick={() => {
                  const m = selectedMember;
                  setSelectedMember(null);
                  startEdit(m);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100 hover:bg-emerald-100 transition"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Member
              </button>
              <button
                type="button"
                onClick={() => {
                  const m = selectedMember;
                  setSelectedMember(null);
                  setDeleteError(null);
                  setDeleteTarget(m);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100 hover:bg-red-100 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-100 transition text-xs"
              >
                Close
              </button>
            </>
          ) : undefined
        }
      >
        {selectedMember && (
          <>
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden flex-shrink-0 ring-4 ring-emerald-50">
                <Image
                  src={selectedMember.image || "/trekkers.png"}
                  alt={selectedMember.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-bold text-slate-900 text-base">{selectedMember.name}</p>
                <p className="text-emerald-600 font-semibold text-sm">{selectedMember.role}</p>
                <p className="text-xs text-slate-400 mt-1">Display Order: {selectedMember.order}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
                Bio
              </p>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                {selectedMember.bio}
              </div>
            </div>
          </>
        )}
      </DetailModal>
    </div>
  );
}
