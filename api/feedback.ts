import type { ServerResponse, IncomingMessage } from "node:http";
export default function feedback(
  _request: IncomingMessage,
  response: ServerResponse,
) {
  response
    .writeHead(501, { "Content-Type": "application/json" })
    .end(JSON.stringify({ error: "Not implemented" }));
}
