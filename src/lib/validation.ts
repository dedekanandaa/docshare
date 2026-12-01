import { z } from "zod";

export const metadataSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).nullable().optional(),
  visibility: z.enum(["public", "unlisted"]).default("unlisted"),
});

export function validateHtmlFile(file: File) {
  if (!file.size) throw new Error("Empty files are not accepted");
  if (file.size > 5 * 1024 * 1024) throw new Error("File exceeds the 5 MB limit");
  const name = file.name.toLowerCase();
  if (!name.endsWith(".html") && !name.endsWith(".htm")) throw new Error("Choose an .html or .htm file");
}

export function extractHtmlTitle(html: string, filename: string) {
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]
    ?.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").trim();
  return title?.slice(0, 200) || filename.replace(/\.(html?|HTML?)$/i, "").slice(0, 200) || "Untitled document";
}
