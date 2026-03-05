import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const db = new Database(process.env.DATABASE_URL || "game.db");

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    coins INTEGER DEFAULT 0,
    gems INTEGER DEFAULT 0,
    strength INTEGER DEFAULT 1,
    speed INTEGER DEFAULT 1,
    defense INTEGER DEFAULT 1,
    energy_regeneration INTEGER DEFAULT 1
  );
`);

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/user/:id", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.post("/api/user", (req, res) => {
    const { id, username } = req.body;
    const stmt = db.prepare("INSERT OR IGNORE INTO users (id, username) VALUES (?, ?)");
    stmt.run(id, username);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    res.json(user);
  });

  // WebSocket Multiplayer Logic
  const rooms = new Map<string, Set<WebSocket>>();

  wss.on("connection", (ws) => {
    let currentRoom: string | null = null;
    let userId: string | null = null;

    ws.on("message", (data) => {
      const message = JSON.parse(data.toString());

      switch (message.type) {
        case "join":
          currentRoom = message.room;
          userId = message.userId;
          if (!rooms.has(currentRoom!)) {
            rooms.set(currentRoom!, new Set());
          }
          rooms.get(currentRoom!)?.add(ws);
          
          // Broadcast join
          broadcastToRoom(currentRoom!, { type: "player_joined", userId });
          break;

        case "move":
        case "attack":
        case "sync":
          if (currentRoom) {
            broadcastToRoom(currentRoom, { ...message, senderId: userId }, ws);
          }
          break;
      }
    });

    ws.on("close", () => {
      if (currentRoom && userId) {
        rooms.get(currentRoom)?.delete(ws);
        broadcastToRoom(currentRoom, { type: "player_left", userId });
      }
    });
  });

  function broadcastToRoom(room: string, data: any, excludeWs?: WebSocket) {
    const clients = rooms.get(room);
    if (clients) {
      const payload = JSON.stringify(data);
      clients.forEach((client) => {
        if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
          client.send(payload);
        }
      });
    }
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist/index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
