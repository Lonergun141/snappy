import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { customAlphabet } from "nanoid";

export type StripFilter = "mono" | "color";

export type Strip = {
  id: string;
  status: "waiting" | "complete";
  filter: StripFilter;
  hostFrames: string[];
  guestFrames: string[];
  hostName: string | null;
  hostNote: string | null;
  guestName: string | null;
  guestNote: string | null;
  createdAt: string;
  completedAt: string | null;
};

export type Particulars = { name: string | null; note: string | null };

type StripRow = {
  id: string;
  status: "waiting" | "complete";
  filter: StripFilter;
  host_frames: string[];
  guest_frames: string[] | null;
  host_name: string | null;
  host_note: string | null;
  guest_name: string | null;
  guest_note: string | null;
  created_at: string;
  completed_at: string | null;
};

export const FRAMES_PER_SIDE = 3;
const BUCKET = "frames";
const MAX_FRAME_BYTES = 1_500_000;

// URL-safe, no look-alike characters, ~59 bits
export const newStripId = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 12);
const newFileKey = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 6);

let admin: SupabaseClient | null = null;
function db() {
  if (admin) return admin;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are missing");
  admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

function publicUrl(path: string) {
  return db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function toStrip(row: StripRow): Strip {
  return {
    id: row.id,
    status: row.status,
    filter: row.filter,
    hostFrames: row.host_frames.map(publicUrl),
    guestFrames: (row.guest_frames ?? []).map(publicUrl),
    hostName: row.host_name,
    hostNote: row.host_note,
    guestName: row.guest_name,
    guestNote: row.guest_note,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

export class StripError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** Validates three JPEG data URLs and returns their bytes. */
export function parseFrames(input: unknown): Buffer[] {
  if (!Array.isArray(input) || input.length !== FRAMES_PER_SIDE) {
    throw new StripError(`Send exactly ${FRAMES_PER_SIDE} frames`, 400);
  }
  return input.map((frame) => {
    const match = typeof frame === "string" && /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(frame);
    if (!match) throw new StripError("Frames must be JPEG images", 400);
    const bytes = Buffer.from(match[1], "base64");
    if (bytes.length === 0 || bytes.length > MAX_FRAME_BYTES) {
      throw new StripError("A frame is too large", 413);
    }
    // JPEG magic number
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new StripError("Frames must be JPEG images", 400);
    return bytes;
  });
}

/** Optional first name (24) and one-line note (80), trimmed, control characters removed. */
export function parseParticulars(input: { name?: unknown; note?: unknown }): Particulars {
  const clean = (v: unknown, max: number) => {
    if (typeof v !== "string") return null;
    const t = v.replace(/\p{Cc}/gu, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    if (t.length > max) throw new StripError(max === 24 ? "Names can be up to 24 characters" : "Notes can be up to 80 characters", 400);
    return t;
  };
  return { name: clean(input.name, 24), note: clean(input.note, 80) };
}

async function uploadFrames(id: string, side: "host" | "guest", frames: Buffer[]) {
  const key = newFileKey();
  const paths = frames.map((_, i) => `${id}/${side}-${i + 1}-${key}.jpg`);
  const results = await Promise.all(
    frames.map((bytes, i) =>
      db().storage.from(BUCKET).upload(paths[i], bytes, {
        contentType: "image/jpeg",
        cacheControl: "31536000",
        upsert: false,
      }),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    await db().storage.from(BUCKET).remove(paths);
    throw new StripError("Could not save your frames. Try again.", 502);
  }
  return paths;
}

export async function getStrip(id: string): Promise<Strip | null> {
  if (!/^[a-z0-9]{6,32}$/.test(id)) return null;
  const { data, error } = await db().from("strips").select("*").eq("id", id).maybeSingle<StripRow>();
  if (error) throw new StripError("Could not load this strip", 502);
  return data ? toStrip(data) : null;
}

export async function createStrip(frames: Buffer[], filter: StripFilter, who: Particulars): Promise<Strip> {
  const id = newStripId();
  const paths = await uploadFrames(id, "host", frames);
  const { data, error } = await db()
    .from("strips")
    .insert({ id, filter, host_frames: paths, status: "waiting", host_name: who.name, host_note: who.note })
    .select("*")
    .single<StripRow>();
  if (error || !data) {
    await db().storage.from(BUCKET).remove(paths);
    throw new StripError("Could not start this strip. Try again.", 502);
  }
  return toStrip(data);
}

export async function completeStrip(id: string, frames: Buffer[], who: Particulars): Promise<Strip> {
  const current = await getStrip(id);
  if (!current) throw new StripError("This strip does not exist", 404);
  if (current.status === "complete") throw new StripError("This strip is already printed", 409);

  const paths = await uploadFrames(id, "guest", frames);
  // Conditional update: only the first finisher wins if two people race.
  const { data, error } = await db()
    .from("strips")
    .update({
      guest_frames: paths,
      guest_name: who.name,
      guest_note: who.note,
      status: "complete",
      completed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("status", "waiting")
    .select("*");
  if (error || !data || data.length === 0) {
    await db().storage.from(BUCKET).remove(paths);
    throw new StripError(error ? "Could not print this strip. Try again." : "This strip is already printed", error ? 502 : 409);
  }
  return toStrip(data[0] as StripRow);
}
