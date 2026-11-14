import fp from "fastify-plugin";
import zlib from "node:zlib";

// Compress JSON / text API responses (brotli or gzip).
//
// Done in an onSend hook on the already-serialised payload, instead of
// @fastify/compress: that plugin sends an empty body when an async handler
// calls reply.send() without returning it, which many controllers here do.
// Streams (static images, files) are left untouched.
const MIN_BYTES = 1024;
const COMPRESSIBLE = /^(application\/(json|javascript|xml)|text\/)/i;

export default fp(async (fastify) => {
  fastify.addHook("onSend", async (request, reply, payload) => {
    if (payload == null || request.method === "HEAD") return payload;
    if (typeof payload !== "string" && !Buffer.isBuffer(payload)) return payload; // stream
    if (reply.getHeader("content-encoding")) return payload;

    const type = String(reply.getHeader("content-type") || "");
    if (!COMPRESSIBLE.test(type)) return payload;

    const body = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
    if (body.length < MIN_BYTES) return payload;

    const accept = String(request.headers["accept-encoding"] || "");
    let out;
    let encoding;
    if (/\bbr\b/.test(accept)) {
      encoding = "br";
      out = zlib.brotliCompressSync(body, {
        params: {
          [zlib.constants.BROTLI_PARAM_QUALITY]: 4,
          [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length,
        },
      });
    } else if (/\bgzip\b/.test(accept)) {
      encoding = "gzip";
      out = zlib.gzipSync(body, { level: 6 });
    } else {
      return payload;
    }

    reply.header("content-encoding", encoding);
    reply.header("vary", "Accept-Encoding");
    reply.header("content-length", out.length);
    return out;
  });
});
