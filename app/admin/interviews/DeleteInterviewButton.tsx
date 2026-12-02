"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteInterviewApplication } from "@/app/actions/interview";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";

export default function DeleteInterviewButton({ id, className, onDeleted }: { id: string; className?: string; onDeleted?: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      const result = await deleteInterviewApplication(id);
      if (result.error) {
        setError(result.error);
      } else {
        setConfirmOpen(false);
        onDeleted?.();
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setConfirmOpen(true);
        }}
        className={`inline-flex justify-center items-center gap-2 transition hover:bg-red-100 ${
          className || "px-3 py-1.5 bg-red-50 text-red-600 text-xs font-bold rounded-lg shadow-sm border border-red-100"
        }`}
        title="Delete Application"
      >
        <Trash2 className="w-3.5 h-3.5" />
        Delete
      </button>

      <ConfirmDeleteModal
        open={confirmOpen}
        title="Delete Application?"
        description="Are you sure you want to delete this interview application? This action cannot be undone."
        deleting={isPending}
        error={error}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
