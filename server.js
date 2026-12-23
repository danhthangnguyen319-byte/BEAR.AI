import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const ALLOWED_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/style.css", "style.css"],
  ["/manifest.json", "manifest.json"],
  ["/knowledge.js", "knowledge.js"],
  ["/engine.js", "engine.js"],
]);

app.disable("x-powered-by");

for (const [route, filename] of ALLOWED_FILES) {
  app.get(route, (_req, res) => {
    res.sendFile(path.join(__dirname, filename));
  });
}

app.use((req, res) => {
  if (req.method === "GET" || req.method === "HEAD") {
    res.sendFile(path.join(__dirname, "index.html"));
    return;
  }
  res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`BearAI Beta Test running at http://${HOST}:${PORT}`);
});
