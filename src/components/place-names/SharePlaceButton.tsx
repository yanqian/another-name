"use client";

import { useState } from "react";

export function SharePlaceButton({ name }: { name: string }) {
  const [status, setStatus] = useState("");

  const share = async () => {
    setStatus("");
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: name, url: window.location.href });
        setStatus("Shared.");
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Link copied.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("The link could not be shared. You can copy it from the address bar.");
    }
  };

  return (
    <div className="share-place">
      <button type="button" onClick={share}>Share this name</button>
      <span aria-live="polite">{status}</span>
    </div>
  );
}
