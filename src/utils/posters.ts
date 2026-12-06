import fs from "node:fs";
import path from "node:path";

/**
 * Observance-day posters live in public/days and are served as-is at
 * /days/<slug>.png (full resolution, stable URLs).
 *
 * This runs at build time only. It deliberately uses the file system instead of
 * import.meta.glob: a glob import makes Vite copy every poster into /_astro/
 * under a hashed name, which doubled the deploy size without anything using it.
 */
const DAYS_DIR = path.join(process.cwd(), "public", "days");
const FALLBACK = "default";

export interface Poster {
  /** Public URL of the poster, e.g. /days/world-environment-day.png */
  src: string;
  /** Intrinsic size, so the browser can reserve space before the image loads */
  width: number;
  height: number;
  /** false when the day has no poster yet and default.png is used instead */
  exists: boolean;
}

/** File-name rule the posters have always used: lower-case, spaces to hyphens. */
export const getPosterSlug = (day: string): string =>
  day.trim().toLowerCase().split(" ").join("-");

let available: Set<string> | undefined;
const sizes = new Map<string, { width: number; height: number }>();

/** Reads width and height from the PNG header (the IHDR chunk) without loading the image. */
function readPngSize(file: string) {
  const header = Buffer.alloc(24);
  const fd = fs.openSync(file, "r");
  try {
    fs.readSync(fd, header, 0, 24, 0);
  } finally {
    fs.closeSync(fd);
  }
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}

export function getPoster(day: string): Poster {
  available ??= new Set(
    fs
      .readdirSync(DAYS_DIR)
      .filter((file) => file.endsWith(".png"))
      .map((file) => file.slice(0, -".png".length))
  );

  const slug = getPosterSlug(day);
  const exists = available.has(slug);
  const name = exists ? slug : FALLBACK;

  let size = sizes.get(name);
  if (!size) {
    size = readPngSize(path.join(DAYS_DIR, `${name}.png`));
    sizes.set(name, size);
  }

  return { src: `/days/${name}.png`, ...size, exists };
}
