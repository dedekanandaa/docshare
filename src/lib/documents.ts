import "server-only";
import { supabaseAdmin } from "@/lib/supabase";

export type Visibility = "public" | "unlisted";
export type DocumentRecord = {
  id: string; slug: string; title: string; description: string | null;
  original_filename: string; storage_key: string; storage_url: string;
  file_size_bytes: number; content_sha256: string; visibility: Visibility;
  created_by: string; created_at: string; updated_at: string; published_at: string | null;
};

export async function listDocuments(search = "") {
  let query = supabaseAdmin().from("documents").select("*").order("created_at", { ascending: false }).limit(500);
  if (search) query = query.or(`title.ilike.%${search.replace(/[(),.]/g, " ")}%,original_filename.ilike.%${search.replace(/[(),.]/g, " ")}%`);
  const { data, error } = await query;
  if (error) throw error;
  return data as DocumentRecord[];
}

export async function getDocument(slug: string) {
  const { data, error } = await supabaseAdmin().from("documents").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data as DocumentRecord | null;
}
