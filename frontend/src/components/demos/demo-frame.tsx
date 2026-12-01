"use client";

import React, { useState } from "react";
import { Play, ExternalLink, Code2, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface DemoFrameProps {
  title: string;
  embedUrl: string;
  externalUrl?: string | null;
  sourceUrl?: string | null;
  thumbnailUrl?: string | null;
  provider?: string | null;
}

export const DemoFrame: React.FC<DemoFrameProps> = ({
  title,
  embedUrl,
  externalUrl,
  sourceUrl,
  thumbnailUrl,
  provider,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLaunch = () => {
    setIsLoading(true);
    setIsLoaded(true);
  };

  return (
    <div className="rounded-card border border-border bg-surface overflow-hidden shadow-card">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-bg-subtle px-3 sm:px-4 py-2.5">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-border" />
          <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-border" />
          <span className="flex h-2.5 w-2.5 shrink-0 rounded-full bg-border" />
          <span className="ml-1 sm:ml-2 font-mono text-xs text-text-muted truncate">
            {provider ? `[${provider.replace("_", " ")}]` : ""} {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isLoaded && (
            <button
              onClick={() => {
                setIsLoading(true);
                const iframe = document.getElementById(`demo-iframe-${title}`) as HTMLIFrameElement;
                if (iframe) iframe.src = embedUrl;
              }}
              title="Reload Demo"
              className="text-text-muted hover:text-text p-1 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-text transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Source</span>
            </a>
          )}

          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-accent transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New tab</span>
            </a>
          )}
        </div>
      </div>

      {/* Frame Container */}
      <div className="relative min-h-[260px] sm:min-h-0 aspect-[4/3] sm:aspect-[16/9] w-full bg-bg-subtle flex items-center justify-center overflow-hidden">
        {!isLoaded ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-6 text-center">
            {thumbnailUrl && (
              <img
                src={thumbnailUrl}
                alt={title}
                className="absolute inset-0 w-full h-full object-cover opacity-20 filter blur-[1px]"
              />
            )}
            <div className="relative z-10 max-w-md space-y-3 sm:space-y-4">
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-accent/15 border border-accent/30 text-accent flex items-center justify-center mx-auto shadow-soft group-hover:scale-105 transition-transform">
                <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-bold text-text">{title}</h4>
                <p className="text-xs text-text-muted mt-1 leading-relaxed">
                  Click to launch live sandboxed interactive environment. Space may take ~15s to wake up if asleep.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={handleLaunch}>
                <Play className="w-4 h-4 mr-1.5" />
                Launch Interactive Demo
              </Button>
            </div>
          </div>
        ) : (
          <>
            {isLoading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-bg/80 backdrop-blur-sm space-y-3">
                <Loader2 className="w-8 h-8 text-accent animate-spin" />
                <p className="text-xs font-mono text-text-muted">
                  Waking up container & loading model...
                </p>
              </div>
            )}
            <iframe
              id={`demo-iframe-${title}`}
              src={embedUrl}
              title={title}
              onLoad={() => setIsLoading(false)}
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              loading="lazy"
            />
          </>
        )}
      </div>
    </div>
  );
};

