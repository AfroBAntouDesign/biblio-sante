// src/components/client/VideoWithOffline.jsx
"use client";

import { useEffect, useState } from "react";
import VideoPlayer from "./VideoPlayer";
import { getVideoBlob } from "@/lib/offline";

export default function VideoWithOffline({ src, stepId, title }) {
  const [url, setUrl] = useState(src);

  useEffect(() => {
    let revoke = null;
    async function load() {
      if (!stepId) { setUrl(src); return; }
      const cached = await getVideoBlob(stepId);
      if (cached?.blob) {
        const blobUrl = URL.createObjectURL(cached.blob);
        revoke = blobUrl;
        setUrl(blobUrl);
      } else {
        setUrl(src);
      }
    }
    load();
    return () => { if (revoke) URL.revokeObjectURL(revoke); };
  }, [src, stepId]);

  return <VideoPlayer url={url} title={title} />;
}
