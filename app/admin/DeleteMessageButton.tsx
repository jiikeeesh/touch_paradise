"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { deleteMessage } from "@/app/actions/messages";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";

interface DeleteMessageButtonProps {
  id: string;
  className?: string;
  showText?: boolean;
  onDeleted?: () => void;
}

export default function DeleteMessageButton({ id, className, showText, onDeleted }: DeleteMessageButtonProps) {
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await deleteMessage(id);
      if (res?.error) {
        setError(res.error);
      } else {
        setConfirmOpen(false);
        onDeleted?.();
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setConfirmOpen(true);
        }}
        disabled={loading}
        className={`inline-flex items-center gap-2 transition ${
          loading 
            ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
            : "bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600"
        } ${className || "p-2 rounded-full justify-center"}`}
        title="Delete Message"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
        {showText && <span>Delete</span>}
      </button>

      <ConfirmDeleteModal
        open={confirmOpen}
        title="Delete Message?"
        description="Are you sure you want to delete this message? This action cannot be undone."
        deleting={loading}
        error={error}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
