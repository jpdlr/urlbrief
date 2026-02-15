# URLBrief

URLBrief is a small URL summarizer API. It fetches a web page, extracts readable text, and returns title, summary, and keywords.

## Endpoints

- `GET /health`
- `POST /summarize`

Example request:

```json
{
  "url": "https://example.com",
  "maxKeywords": 8
}
```

## Quick start

```bash
npm install
npm run dev
```

Server defaults to `http://localhost:8899`.

## Scripts

- `npm run dev`
- `npm run typecheck`
- `npm test`
- `npm run build`

## License

MIT
