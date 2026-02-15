import Fastify from "fastify";
import { extractKeywords, extractTitle, stripHtml, summarizeText } from "./summarize";

type FetchImpl = typeof fetch;

type SummarizeBody = {
  url?: string;
  maxKeywords?: number;
};

export function buildServer(options: { fetchImpl?: FetchImpl } = {}) {
  const app = Fastify({ logger: true });
  const fetchImpl = options.fetchImpl ?? fetch;

  app.get("/health", async () => ({ status: "ok" }));

  app.post<{ Body: SummarizeBody }>("/summarize", async (request, reply) => {
    const url = request.body?.url?.trim();
    const maxKeywords = Number(request.body?.maxKeywords ?? 8);

    if (!url) {
      return reply.code(400).send({ error: "url is required" });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return reply.code(400).send({ error: "url is invalid" });
    }

    try {
      const upstream = await fetchImpl(parsedUrl.toString());
      if (!upstream.ok) {
        return reply.code(502).send({ error: `upstream request failed (${upstream.status})` });
      }

      const html = await upstream.text();
      const text = stripHtml(html);
      const title = extractTitle(html);

      return {
        url: parsedUrl.toString(),
        title,
        summary: summarizeText(text, 3),
        keywords: extractKeywords(text, Math.max(1, Math.min(maxKeywords, 20)))
      };
    } catch (error) {
      request.log.error(error);
      return reply.code(502).send({ error: "failed to fetch url" });
    }
  });

  return app;
}

if (process.env.NODE_ENV !== "test") {
  const app = buildServer();
  const port = Number(process.env.PORT ?? 8899);
  app.listen({ port, host: "0.0.0.0" }).catch((error) => {
    app.log.error(error);
    process.exit(1);
  });
}
