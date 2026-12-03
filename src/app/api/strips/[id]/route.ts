import { completeStrip, getStrip, parseFrames, parseParticulars, StripError } from "@/lib/strips";

export async function GET(_request: Request, ctx: RouteContext<"/api/strips/[id]">) {
  try {
    const { id } = await ctx.params;
    const strip = await getStrip(id);
    if (!strip) throw new StripError("This strip does not exist", 404);
    return Response.json(strip, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return errorResponse(err);
  }
}

/** The guest finishes the strip with their three frames. */
export async function POST(request: Request, ctx: RouteContext<"/api/strips/[id]">) {
  try {
    const { id } = await ctx.params;
    const body = (await request.json().catch(() => null)) as { frames?: unknown; name?: unknown; note?: unknown } | null;
    if (!body) throw new StripError("Invalid request", 400);
    const strip = await completeStrip(id, parseFrames(body.frames), parseParticulars(body));
    return Response.json(strip);
  } catch (err) {
    return errorResponse(err);
  }
}

function errorResponse(err: unknown) {
  if (err instanceof StripError) return Response.json({ error: err.message }, { status: err.status });
  console.error(err);
  return Response.json({ error: "Something went wrong" }, { status: 500 });
}
