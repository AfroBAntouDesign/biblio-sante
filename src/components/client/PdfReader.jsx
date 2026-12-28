// src/components/client/PdfReader.jsx
"use client";

export default function PdfReader({ url, title }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-2">
        <p className="truncate text-sm font-medium text-slate-700">{title}</p>
      </div>
      <iframe
        src={url}
        className="h-[75vh] w-full"
        title={title}
      />
    </div>
  );
}