import { createStrip, parseFrames, StripError } from "@/lib/strips";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { frames?: unknown; filter?: unknown } | null;
    if (!body) throw new StripError("Invalid request", 400);
    const frames = parseFrames(body.frames);
    const filter = body.filter === "color" ? "color" : "mono";
    const strip = await createStrip(frames, filter);
    return Response.json(strip, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}

function errorResponse(err: unknown) {
  if (err instanceof StripError) return Response.json({ error: err.message }, { status: err.status });
  console.error(err);
  return Response.json({ error: "Something went wrong" }, { status: 500 });
}
