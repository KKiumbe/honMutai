import { existsSync } from "fs";
import path from "path";

/** Finds /public/images/<base>.(jpg|jpeg|png|webp) and returns its public path, or null. */
export function findImage(base: string): string | null {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    if (existsSync(path.join(process.cwd(), "public", "images", `${base}.${ext}`))) return `/images/${base}.${ext}`;
  }
  return null;
}

export const portraitPath = () => findImage("prince");
