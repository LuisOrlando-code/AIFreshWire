"use client";

import React, { useState } from "react";

export function SocialShareButtons({
  tweetText,
  twitterIntentUrl,
  facebookSharerUrl,
}: {
  tweetText: string;
  twitterIntentUrl: string;
  facebookSharerUrl: string;
}) {
  const [copiedFb, setCopiedFb] = useState(false);

  const handleFacebookShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      // Copy the text to clipboard so the user can easily paste it into Facebook's empty box
      await navigator.clipboard.writeText(tweetText);
      setCopiedFb(true);
      setTimeout(() => setCopiedFb(false), 3000);

      // Open Facebook Share dialog in a popup window
      const width = 600;
      const height = 600;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      window.open(
        facebookSharerUrl,
        "facebook-share-dialog",
        `width=${width},height=${height},top=${top},left=${left}`
      );
    } catch (err) {
      console.error("Failed to copy text: ", err);
      // Fallback: just open the window anyway
      window.open(facebookSharerUrl, "_blank");
    }
  };

  return (
    <div className="flex flex-col gap-3 min-w-[200px]">
      <a
        href={twitterIntentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-bold text-background transition-transform hover:scale-105 active:scale-95"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Post to X
      </a>

      <button
        onClick={handleFacebookShare}
        className="flex items-center justify-center gap-2 rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95 relative"
      >
        {copiedFb ? (
          <span className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-surface-elevated px-2 py-1 text-xs font-bold text-emerald-400 shadow-md border border-border-subtle animate-in fade-in slide-in-from-bottom-2">
            Text Copied! Now press Ctrl+V
          </span>
        ) : null}
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
        </svg>
        Share to Facebook
      </button>
    </div>
  );
}
