// src/components/client/VideoPlayer.jsx
"use client";

export default function VideoPlayer({ url, title }) {
  return (
    <div className="overflow-hidden rounded-xl bg-black">
      <video
        src={url}
        controls
        className="h-auto w-full"
        poster=""
        preload="metadata"
      >
        Votre navigateur ne supporte pas la vidéo.
      </video>
      {title && (
        <p className="bg-slate-900 px-4 py-2 text-sm text-white">{title}</p>
      )}
    </div>
  );
}