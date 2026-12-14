import express from "express";
import path from "path";
import { registerRoutes } from "./routes";

const app = express();
app.use(express.json());

(async () => {
  const server = await registerRoutes(app);
  if (process.env.NODE_ENV === "production") {
    const dist = path.resolve(import.meta.dirname, "public");
    app.use(express.static(dist));
    app.use("*", (_req, res) => res.sendFile(path.resolve(dist, "index.html")));
  }
  // The port xCloud (or Replit) sets; this serves both the API and the client.
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({ port, host: "0.0.0.0", reusePort: true }, () => console.log(`serving on port ${port}`));
})();
