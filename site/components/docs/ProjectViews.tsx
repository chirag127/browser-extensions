// Server components for the non-Markdown project pages: home, features and screenshots.
import { ArrowRight, Download, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import type { Feature, ProjectData, Shot } from '@/lib/site-data';
import { pageHref } from '@/lib/site-data';

const BUTTON =
  'inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
const PRIMARY = `${BUTTON} bg-primary text-primary-foreground hover:bg-primary/90`;
const OUTLINE = `${BUTTON} border bg-background hover:bg-accent hover:text-accent-foreground`;

export function FeatureGrid({ features }: { readonly features: readonly Feature[] }) {
  if (features.length === 0)
    return <p className="text-muted-foreground">The feature list has not been written yet.</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {features.map((feature) => (
        <li
          key={feature.title}
          className="rounded-lg border bg-card p-4 transition-colors hover:bg-accent/40"
        >
          <h3 className="font-semibold text-card-foreground">{feature.title}</h3>
          {feature.description && (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ShotFigure({ shot }: { readonly shot: Shot }) {
  return (
    <figure className="space-y-2">
      {/* biome-ignore lint/performance/noImgElement: static export with unoptimized images */}
      <img
        src={shot.src}
        alt={shot.alt}
        loading="lazy"
        decoding="async"
        className="w-full rounded-lg border bg-muted"
      />
      {shot.caption && <figcaption className="text-sm text-muted-foreground">{shot.caption}</figcaption>}
    </figure>
  );
}

export function ScreenshotGallery({ project }: { readonly project: ProjectData }) {
  if (project.shots.length === 0) {
    return (
      <aside role="note" className="rounded-lg border bg-muted/60 px-4 py-3 text-sm">
        <p className="font-semibold">No screenshots yet</p>
        <p className="mt-1 text-muted-foreground">Screenshots of {project.name} will appear here.</p>
      </aside>
    );
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {project.shots.map((shot) => (
        <ShotFigure key={shot.src} shot={shot} />
      ))}
    </div>
  );
}

const LEARN_MORE: { slug: string; title: string; text: (name: string) => string }[] = [
  { slug: 'features', title: 'Features', text: (name) => `What ${name} can do.` },
  { slug: 'install', title: 'Install', text: () => 'Get it from a store or load it from source.' },
  { slug: 'screenshots', title: 'Screenshots', text: () => 'Pictures of the extension in use.' },
  {
    slug: 'permissions',
    title: 'Permissions explained',
    text: () => 'What each permission allows, and why.',
  },
  { slug: 'changelog', title: 'Changelog', text: () => 'What changed in each release.' },
  { slug: 'privacy', title: 'Privacy policy', text: () => 'What data is collected, stored and sent.' },
  { slug: 'terms', title: 'Terms of use', text: () => 'The license and the rules for using it.' },
  { slug: 'support', title: 'Support', text: () => 'Ask a question or report a problem.' },
];

export function ProjectHome({ project }: { readonly project: ProjectData }) {
  const firstDoc = project.pages.find((page) => page.slug.startsWith('docs/'));
  const cards = LEARN_MORE.map((card) => ({ href: pageHref(project.slug, card.slug), ...card }));
  if (firstDoc) {
    cards.splice(4, 0, {
      slug: firstDoc.slug,
      href: pageHref(project.slug, firstDoc.slug),
      title: 'Docs',
      text: () => 'Guides and how-tos.',
    });
  }
  const first = project.shots[0];
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Link href={pageHref(project.slug, 'install')} className={PRIMARY}>
          <Download className="size-4" aria-hidden="true" />
          Install
        </Link>
        <Link href={pageHref(project.slug, 'features')} className={OUTLINE}>
          See the features
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <a href={project.repoUrl} className={OUTLINE} target="_blank" rel="noopener noreferrer">
          Source code
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>

      {project.features.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">What it does</h2>
          <FeatureGrid features={project.features} />
        </section>
      )}

      {first && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">See it</h2>
          <ShotFigure shot={first} />
          {project.shots.length > 1 && (
            <Link
              href={pageHref(project.slug, 'screenshots')}
              className="text-sm underline underline-offset-4"
            >
              See all {project.shots.length} screenshots
            </Link>
          )}
        </section>
      )}

      <section className="space-y-3" data-pagefind-ignore="">
        <h2 className="text-xl font-semibold tracking-tight">Learn more</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {cards.map((card) => (
            <li key={card.href}>
              <Link
                href={card.href}
                className="flex h-full flex-col gap-1 rounded-lg border bg-card p-4 transition-colors hover:bg-accent"
              >
                <span className="inline-flex items-center gap-1 font-medium text-card-foreground">
                  {card.title}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
                <span className="text-sm text-muted-foreground">{card.text(project.name)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ProjectFeatures({ project }: { readonly project: ProjectData }) {
  return (
    <div className="space-y-5">
      <p>{project.name} can do these things:</p>
      <FeatureGrid features={project.features} />
      <p className="text-sm">
        To see what {project.name} may access to do this, read{' '}
        <Link href={pageHref(project.slug, 'permissions')} className="underline underline-offset-4">
          the permissions page
        </Link>
        .
      </p>
      <Link href={pageHref(project.slug, 'install')} className={PRIMARY}>
        <Download className="size-4" aria-hidden="true" />
        Install
      </Link>
    </div>
  );
}
