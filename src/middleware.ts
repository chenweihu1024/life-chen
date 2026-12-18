import { defineMiddleware } from "astro:middleware";
import { readFileSync, statSync } from "node:fs";
import { resolveAssetVideo, resolvePitMedia } from "./lib/pit-media.mjs";

function mediaResponse(file: string, type: string, request: Request) {
  const size = statSync(file).size;
  const range = request.headers.get("range");
  if (!range) {
    const data = readFileSync(file);
    return new Response(data, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(data.byteLength),
        "Accept-Ranges": "bytes",
      },
    });
  }

  const match = /bytes=(\d*)-(\d*)/.exec(range);
  const start = match?.[1] ? Number(match[1]) : 0;
  const end = match?.[2] ? Number(match[2]) : size - 1;
  if (!match || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= size || end < start) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}` },
    });
  }

  const last = Math.min(end, size - 1);
  const data = readFileSync(file).subarray(start, last + 1);
  return new Response(data, {
    status: 206,
    headers: {
      "Content-Type": type,
      "Content-Range": `bytes ${start}-${last}/${size}`,
      "Content-Length": String(data.byteLength),
      "Accept-Ranges": "bytes",
    },
  });
}

export const onRequest = defineMiddleware(async (context, next) => {
  const media = resolvePitMedia(context.url.pathname) ?? resolveAssetVideo(context.url.pathname);
  if (!media) return next();
  return mediaResponse(media.file, media.type, context.request);
});
