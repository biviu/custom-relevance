"use client";

import { useEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import { Check, Download, ImageIcon, Link2 } from "lucide-react";
import { SMALL_BUTTON } from "@/components/ui";
import { imageFileName, imageUrl, linkedInUrl, shareText, shareUrl, xIntentUrl } from "@/lib/share";
import { BASE_PATH } from "@/lib/site";
import { cn } from "@/lib/utils";

type Channel = "x" | "linkedin" | "copy_link" | "copy_image" | "download";

/** Only the channel is sent: the factor is user text and stays out of analytics. */
function track(channel: Channel) {
  posthog.capture("map_shared", { channel });
}

/**
 * Share a map: post it to X or LinkedIn (both show the map's share card),
 * copy its biviu.com link, or copy/download the card itself.
 */
export function ShareBar({ factor, top }: { factor: string; top: string[] }) {
  const [done, setDone] = useState<"link" | "image" | "downloaded" | null>(null);
  const [copyingImage, setCopyingImage] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const link = shareUrl(factor);
  // Same-origin, so it works on localhost and the Railway domain too.
  const image = imageUrl(factor, BASE_PATH);
  const fileName = imageFileName(factor);

  function flash(what: NonNullable<typeof done>) {
    setDone(what);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(null), 1800);
  }

  async function fetchImage(): Promise<Blob> {
    const res = await fetch(image);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    return blob.type === "image/png" ? blob : new Blob([blob], { type: "image/png" });
  }

  async function download() {
    const url = URL.createObjectURL(await fetchImage());
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      flash("link");
      track("copy_link");
    } catch {
      // Clipboard blocked: select-and-copy isn't possible without an input, so do nothing.
    }
  }

  async function copyImage() {
    setCopyingImage(true);
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) throw new Error("unsupported");
      // Safari needs the item created synchronously in the click, with the blob as a promise.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": fetchImage() })]);
      flash("image");
      track("copy_image");
    } catch {
      // No image clipboard (older Firefox, some phones): hand over the file instead.
      try {
        await download();
        flash("downloaded");
        track("download");
      } catch {
        // Nothing more to try; the buttons stay as they are.
      }
    } finally {
      setCopyingImage(false);
    }
  }

  return (
    <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-end sm:px-0">
      <a
        href={xIntentUrl(shareText(factor, top), link)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("x")}
        className={SMALL_BUTTON}
      >
        <XLogo />
        Share to X
      </a>
      <a
        href={linkedInUrl(link)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("linkedin")}
        className={SMALL_BUTTON}
      >
        <LinkedInLogo />
        Share to LinkedIn
      </a>
      <button type="button" onClick={copyLink} className={SMALL_BUTTON} aria-live="polite">
        {done === "link" ? <Check className="size-4 text-accent" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
        {done === "link" ? "Copied" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={copyImage}
        disabled={copyingImage}
        className={SMALL_BUTTON}
        aria-live="polite"
      >
        {done === "image" || done === "downloaded" ? (
          <Check className="size-4 text-accent" aria-hidden />
        ) : (
          <ImageIcon className="size-4" aria-hidden />
        )}
        {done === "image" ? "Copied" : done === "downloaded" ? "Downloaded" : "Copy image"}
      </button>
      <a
        href={image}
        download={fileName}
        onClick={() => track("download")}
        aria-label="Download image"
        title="Download image"
        className={cn(SMALL_BUTTON, "w-9 px-0")}
      >
        <Download className="size-4" aria-hidden />
      </a>
    </div>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 text-[#0a66c2]" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
