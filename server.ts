import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, "user_profiles.json");

// Helper to read/write data
const getProfiles = () => {
  if (!fs.existsSync(DATA_FILE)) return {};
  try {
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return {};
  }
};

const saveProfiles = (profiles: any) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(profiles, null, 2));
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get("/api/profiles/:name", (req, res) => {
    const profiles = getProfiles();
    const profile = profiles[req.params.name];
    if (profile) {
      res.json(profile);
    } else {
      res.status(404).json({ error: "Profile not found" });
    }
  });

  app.post("/api/profiles", (req, res) => {
    const profile = req.body;
    if (!profile.name) {
      return res.status(400).json({ error: "Name is required" });
    }
    const profiles = getProfiles();
    profiles[profile.name] = profile;
    saveProfiles(profiles);
    res.json({ status: "ok", message: "Profile synced successfully" });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
