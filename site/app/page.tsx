import { ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { getSiteData } from '@/lib/site-data';

export default function HomePage() {
  const data = getSiteData();
  const pageCount = data.projects.reduce((sum, project) => sum + project.pages.length, 0);
  const releases = data.projects.reduce((sum, project) => sum + project.history.length, 0);

  return (
    <div data-pagefind-body="" className="space-y-10">
      <section className="space-y-4 border-b pb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{data.site.title}</h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">{data.site.description}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href="/projects/"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse all projects
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/changelog/"
            className="inline-flex h-9 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-accent"
          >
            What changed
          </Link>
          <a
            href={data.site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Source code
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">At a glance</h2>
        <p className="text-muted-foreground">
          {data.projects.length} projects with {pageCount} pages of guides, install steps and policies.{' '}
          {releases} releases in all.
        </p>
        <div className="grid gap-3 sm:grid-cols-3" data-pagefind-ignore="">
          {[
            { href: '/projects/', title: 'All projects', text: 'A table of every extension.' },
            {
              href: '/compare/',
              title: 'Compare projects',
              text: 'Version, license and policies side by side.',
            },
            { href: '/changelog/', title: 'Changelog', text: 'Releases across every project, newest first.' },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="flex flex-col gap-1 rounded-lg border bg-card p-4 transition-colors hover:bg-accent"
            >
              <span className="font-medium">{card.title}</span>
              <span className="text-sm text-muted-foreground">{card.text}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Projects</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {data.projects.map((project) => (
            <li key={project.slug}>
              <Link
                href={`/${project.slug}/`}
                className="flex h-full flex-col gap-2 rounded-lg border bg-card p-4 transition-colors hover:bg-accent"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{project.name}</span>
                  <span className="rounded-md border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                    {project.typeLabel}
                  </span>
                  {project.history[0] && (
                    <span className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">
                      {project.history[0].name}
                    </span>
                  )}
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground">{project.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
