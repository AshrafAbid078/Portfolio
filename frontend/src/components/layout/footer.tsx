import React from "react";
import Link from "next/link";
import { Mail, ArrowUp, ExternalLink } from "lucide-react";
import { components } from "@/lib/api/types.gen";

type SocialLink = components["schemas"]["SocialLinkOut"];

export interface FooterProps {
  footerText?: string | null;
  socialLinks?: SocialLink[];
  profileName?: string;
}

export const Footer: React.FC<FooterProps> = ({
  footerText,
  socialLinks = [],
  profileName = "Ashraf Abid",
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-subtle/50 transition-colors">
      <div className="mx-auto max-w-container px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Left info */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <span className="flex h-6 w-6 items-center justify-center rounded-chip bg-accent text-accent-fg font-mono text-xs font-bold">
              {profileName.charAt(0)}
            </span>
            <span className="text-sm text-text-muted">
              {footerText || `© ${currentYear} ${profileName}. All rights reserved.`}
            </span>
          </div>

          {/* Social Links */}
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-4 text-text-muted">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  className="p-2 rounded-chip hover:text-accent hover:bg-surface border border-transparent hover:border-border transition-all"
                >
                  <span className="text-xs font-mono capitalize">{link.platform}</span>
                </a>
              ))}
            </div>
          )}

          {/* Back to top */}
          <div>
            <a
              href="#main-content"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              TOP
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
