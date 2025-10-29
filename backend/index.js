// ==========================
// backend/index.js
// ==========================
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { v4 as uuidv4 } from "uuid";

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// File data sementara
const DATA_FILE = "./data.json";

// Fungsi bantu untuk baca/tulis data
function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ rooms: {} }, null, 2));
  }
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ====================================
// 1️⃣ Buat Room Baru
// ====================================
app.post("/api/create-room", (req, res) => {
  const data = readData();
  const roomId = "W" + Math.floor(1000 + Math.random() * 9000);
  data.rooms[roomId] = {
    id: roomId,
    status: "waiting", // waiting | active
    players: [],
  };
  writeData(data);
  res.json({ roomId });
});

// ====================================
// 2️⃣ Join ke Room
// ====================================
app.post("/api/join-room", (req, res) => {
  const { roomId, name, role } = req.body;
  const data = readData();

  if (!data.rooms[roomId]) {
    return res.status(404).json({ error: "Room tidak ditemukan" });
  }

  const player = {
    id: uuidv4(),
    name,
    role,
    alive: true,
  };

  data.rooms[roomId].players.push(player);
  writeData(data);
  res.json({ success: true, player });
});

// ====================================
// 3️⃣ Lihat daftar pemain dalam room
// ====================================
app.get("/api/room/:id/players", (req, res) => {
  const { id } = req.params;
  const data = readData();

  if (!data.rooms[id]) {
    return res.status(404).json({ error: "Room tidak ditemukan" });
  }

  res.json(data.rooms[id]);
});

// ====================================
// 4️⃣ Edit atau Eliminasi pemain
// ====================================
app.put("/api/room/:roomId/player/:playerId", (req, res) => {
  const { roomId, playerId } = req.params;
  const { role, alive } = req.body;
  const data = readData();

  const room = data.rooms[roomId];
  if (!room) return res.status(404).json({ error: "Room tidak ditemukan" });

  const player = room.players.find((p) => p.id === playerId);
  if (!player) return res.status(404).json({ error: "Pemain tidak ditemukan" });

  if (role !== undefined) player.role = role;
  if (alive !== undefined) player.alive = alive;

  writeData(data);
  res.json({ success: true, player });
});

// ====================================
// 5️⃣ Mulai Game
// ====================================
app.post("/api/room/:id/start", (req, res) => {
  const { id } = req.params;
  const data = readData();

  if (!data.rooms[id]) {
    return res.status(404).json({ error: "Room tidak ditemukan" });
  }

  data.rooms[id].status = "active";
  writeData(data);
  res.json({ success: true, status: "active" });
});

// ====================================
// 6️⃣ Reset Room
// ====================================
app.delete("/api/room/:id/reset", (req, res) => {
  const { id } = req.params;
  const data = readData();

  if (!data.rooms[id]) {
    return res.status(404).json({ error: "Room tidak ditemukan" });
  }

  delete data.rooms[id];
  writeData(data);
  res.json({ success: true });
});

// ====================================
// 7️⃣ Jalankan server
// ====================================
app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});

// Port default dari hosting (Render / Vercel) atau 5000 untuk lokal
const PORT = process.env.PORT || 5000;

// Jalankan server
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
