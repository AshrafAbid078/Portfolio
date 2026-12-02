import { Mail } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SectionHeading } from "@/components/ui/section-heading";
import type { components } from "@/lib/api/types.gen";

type Profile = components["schemas"]["ProfileOut"];
type QuickFact = components["schemas"]["QuickFact"];

const availabilityLabels = {
  open_to_work: "Available for full-time roles",
  freelance: "Available for freelance work",
  not_available: "Not currently available",
};

function publicText(value?: string | null): string | undefined {
  const text = value?.trim();
  return text && !text.startsWith("TODO:") ? text : undefined;
}

function experienceSince(startedOn?: string | null): string | undefined {
  if (!startedOn) return;

  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  if (startedOn > date) return;

  const beforeAnniversary = date.slice(5) < startedOn.slice(5);
  const years =
    now.getUTCFullYear() -
    Number(startedOn.slice(0, 4)) -
    Number(beforeAnniversary);
  if (years < 1) return "Less than 1 year";
  return years === 1 ? "1 year" : `${years} years`;
}

export function AboutSection({ profile }: { profile?: Profile }) {
  const about = publicText(profile?.about_md);
  const story =
    about === "## About Me\n\nTODO: Write your professional story here."
      ? undefined
      : about;
  const location = publicText(profile?.location);
  const email = publicText(profile?.public_email);
  const experience = experienceSince(profile?.started_career_on);
  const availability = profile?.availability;
  const status = availability
    ? publicText(profile?.availability_note) || availabilityLabels[availability]
    : undefined;

  const customFacts = (profile?.quick_facts ?? []).flatMap(
    ({ label, value }) => {
      const name = publicText(label);
      const text = publicText(value);
      return name && text ? [{ label: name, value: text }] : [];
    }
  );
  const facts: QuickFact[] = [];
  const addFact = (label: string, value?: string) => {
    if (
      value &&
      !customFacts.some(
        (fact) => fact.label.toLowerCase() === label.toLowerCase()
      )
    ) {
      facts.push({ label, value });
    }
  };
  addFact("Experience", experience);
  facts.push(...customFacts);
  addFact("Current Status", status);
  addFact("Location", location);

  const hasBioCard = Boolean(story || email);

  return (
    <section id="about" className="scroll-mt-24">
      <div className="mx-auto max-w-container px-4 sm:px-6">
        <SectionHeading
          className="break-words"
          badge="About Me"
          title={
            publicText(profile?.about_title) || "Engineering Background & Focus"
          }
          subtitle={publicText(profile?.about_intro)}
        />

        <div
          className={`grid items-start gap-6 sm:gap-8 ${
            hasBioCard && facts.length > 0
              ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
              : ""
          }`}
        >
          {hasBioCard && (
            <div className="min-w-0 max-w-prose rounded-card border border-border bg-surface p-5 sm:p-8">
              {story && (
                <div className="markdown-copy break-words text-sm text-text-muted sm:text-base">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    skipHtml
                    components={{
                      h1: "h3",
                      h2: "h3",
                      table: ({ children }) => (
                        <div className="overflow-x-auto">
                          <table>{children}</table>
                        </div>
                      ),
                    }}
                  >
                    {story}
                  </ReactMarkdown>
                </div>
              )}
              {email && (
                <div
                  className={`flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-text-muted ${
                    story ? "mt-5 border-t border-border pt-4" : ""
                  }`}
                >
                  <a
                    href={`mailto:${email}`}
                    className="flex min-w-0 items-center gap-2 break-all hover:text-text hover:underline"
                  >
                    <Mail
                      className="size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    {email}
                  </a>
                </div>
              )}
            </div>
          )}

          {facts.length > 0 && (
            <aside
              aria-labelledby="about-facts"
              className="min-w-0 max-w-prose rounded-card border border-border bg-surface p-5 sm:p-6"
            >
              <h3
                id="about-facts"
                className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-text-muted"
              >
                Quick Profile Facts
              </h3>
              <dl className="divide-y divide-border">
                {facts.map(({ label, value }, index) => (
                  <div key={index} className="py-3 first:pt-0 last:pb-0">
                    <dt className="break-words text-xs text-text-muted">
                      {label}
                    </dt>
                    <dd className="mt-1 break-words text-sm font-semibold text-text">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
