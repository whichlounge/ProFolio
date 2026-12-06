"use client";

export default function DeleteButton({ label = "Delete", message = "Delete this item? This cannot be undone." }: { label?: string; message?: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}
      className="rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
    >
      {label}
    </button>
  );
}
