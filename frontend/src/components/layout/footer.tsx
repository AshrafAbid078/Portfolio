import React from "react";
import Link from "next/link";
import { Mail, ArrowUp } from "lucide-react";
import { components } from "@/lib/api/types.gen";
import { getSocialIcon, GithubIcon, LinkedinIcon, FacebookIcon } from "@/components/ui/social-icons";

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

  // Fallback defaults if database has not yet been populated via /admin
  const defaultSocials = [
    { platform: "github", url: "https://github.com/AshrafAbid078" },
    { platform: "linkedin", url: "https://linkedin.com" },
    { platform: "facebook", url: "https://facebook.com" },
  ];

  const activeLinks = socialLinks.length > 0 ? socialLinks : defaultSocials;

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

          {/* Social Links with Icons */}
          <div className="flex items-center gap-3 text-text-muted">
            {activeLinks.map((link, idx) => {
              const icon = getSocialIcon(link.platform);
              return (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  title={link.platform}
                  className="p-2.5 rounded-chip text-text-muted hover:text-accent bg-surface border border-border hover:border-accent/40 hover:shadow-soft transition-all duration-200 group flex items-center gap-2"
                >
                  {icon}
                  <span className="text-xs font-mono capitalize hidden md:inline">
                    {link.platform}
                  </span>
                </a>
              );
            })}
          </div>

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
