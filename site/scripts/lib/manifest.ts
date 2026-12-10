// Reads a WebExtension manifest.json (Manifest V2 or V3) so the permissions page and the version badge
// match the real code (ported from chirag127/project-pages, MIT).
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';

export interface ManifestInfo {
  /** Project-relative path with forward slashes. */
  path: string;
  /** Absolute file path. */
  file: string;
  folder: string;
  manifestVersion: number;
  version?: string;
  permissions: string[];
  optionalPermissions: string[];
  hostPermissions: string[];
  optionalHostPermissions: string[];
  contentScriptMatches: string[];
  gecko: boolean;
}

const CANDIDATES = [
  'manifest.json',
  'src/manifest.json',
  'public/manifest.json',
  'static/manifest.json',
  'extension/manifest.json',
];

export function isHostPattern(value: string): boolean {
  return value === '<all_urls>' || value.includes('://');
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function inside(root: string, rel: string): string {
  const file = resolve(root, rel);
  const back = relative(root, file);
  if (back.startsWith('..') || isAbsolute(back)) throw new Error(`Path leaves the project: ${rel}`);
  return file;
}

function parse(slug: string, root: string, rel: string): Record<string, unknown> | undefined {
  const file = inside(root, rel);
  if (!existsSync(file)) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`${slug}: ${rel} is not valid JSON: ${(error as Error).message}`);
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(`${slug}: ${rel} must hold a JSON object`);
  }
  return data as Record<string, unknown>;
}

export function readManifest(slug: string, projectRoot: string, explicit?: string): ManifestInfo | undefined {
  let rel: string | undefined;
  let data: Record<string, unknown> | undefined;
  if (explicit) {
    data = parse(slug, projectRoot, explicit);
    if (!data || typeof data.manifest_version !== 'number') {
      throw new Error(`${slug}: details.manifest is missing or not an extension manifest: ${explicit}`);
    }
    rel = explicit;
  } else {
    for (const candidate of CANDIDATES) {
      const found = parse(slug, projectRoot, candidate);
      if (found && typeof found.manifest_version === 'number') {
        rel = candidate;
        data = found;
        break;
      }
    }
  }
  if (!data || !rel) return undefined;

  const permissions = strings(data.permissions);
  const optional = strings(data.optional_permissions);
  const hostPermissions = [...strings(data.host_permissions), ...permissions.filter(isHostPattern)];
  const optionalHostPermissions = [
    ...strings(data.optional_host_permissions),
    ...optional.filter(isHostPattern),
  ];
  const scripts = Array.isArray(data.content_scripts) ? data.content_scripts : [];
  const matches = scripts.flatMap((entry) =>
    typeof entry === 'object' && entry !== null ? strings((entry as Record<string, unknown>).matches) : [],
  );
  const gecko = [data.browser_specific_settings, data.applications].some(
    (value) => typeof value === 'object' && value !== null && 'gecko' in value,
  );
  const file = inside(projectRoot, rel);
  const path = relative(projectRoot, file).replace(/\\/g, '/');
  return {
    path,
    file,
    folder: dirname(path) === '.' ? '' : dirname(path),
    manifestVersion: data.manifest_version as number,
    version: typeof data.version === 'string' ? data.version : undefined,
    permissions: unique(permissions.filter((item) => !isHostPattern(item))),
    optionalPermissions: unique(optional.filter((item) => !isHostPattern(item))),
    hostPermissions: unique(hostPermissions),
    optionalHostPermissions: unique(optionalHostPermissions),
    contentScriptMatches: unique(matches),
    gecko,
  };
}
