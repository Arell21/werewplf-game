const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const shortid = require('shortid');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_PATH = path.join(__dirname, 'data', 'rooms.json');

// ensure data folder + file
if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));
if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, JSON.stringify({ rooms: {} }, null, 2));

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  } catch (e) {
    return { rooms: {} };
  }
}
function writeData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

/*
Room structure:
rooms: {
  <roomId>: {
    id: <roomId>,
    createdAt: timestamp,
    status: 'waiting'|'active',
    players: [{ id, name, roleId, alive }],
    roles: [ { id, name, description } ] // optional
  }
}
*/

// helper: default roles (as requested)
const defaultRoles = [
  "Werewolf","Villager","Seer","Guardian","Impression Seer","Drunk","Hunter","Major","King","Harlot",
  "Bomberman","Great Shaman","Doctor","Lycan","Wolfman","Cursed","Tough Guy","Lone Wolf","Sorcerer","Gunner",
  "Beholder","Traitor","Blacksmith","Mason","Orphan","Thief","Psychopath","Vampire","Ghost","Politicant",
  "Spellcaster","Disease","Lover"
].map((n, i) => ({ id: (n.toLowerCase().replace(/\s+/g,'_')), name: n, description: "Nanti di isi" }));

// Create room
app.post('/api/create-room', (req, res) => {
  const data = readData();
  // generate room id W + random 4 chars
  let roomId;
  do {
    roomId = 'W' + shortid.generate().slice(0,4).toUpperCase();
  } while (data.rooms[roomId]);
  data.rooms[roomId] = {
    id: roomId,
    createdAt: Date.now(),
    status: 'waiting',
    players: [],
    roles: defaultRoles
  };
  writeData(data);
  res.json({ ok: true, roomId, room: data.rooms[roomId] });
});

// Join room (player submits name & chosen roleId)
app.post('/api/join-room', (req, res) => {
  const { roomId, name, roleId } = req.body;
  if (!roomId || !name || !roleId) return res.status(400).json({ ok: false, error: 'Missing fields' });
  const data = readData();
  const room = data.rooms[roomId];
  if (!room) return res.status(404).json({ ok: false, error: 'Room not found' });
  if (room.status === 'active') return res.status(400).json({ ok:false, error:'Game already started' });
  // create player
  const player = { id: shortid.generate(), name: name.trim(), roleId, alive: true };
  room.players.push(player);
  writeData(data);
  res.json({ ok: true, player, roomId });
});

// Get players in room
app.get('/api/room/:id/players', (req, res) => {
  const data = readData();
  const room = data.rooms[req.params.id];
  if (!room) return res.status(404).json({ ok:false, error:'Room not found' });
  res.json({ ok:true, players: room.players, status: room.status, roles: room.roles });
});

// Update player (edit role / eliminate / revive)
app.put('/api/room/:id/player/:playerId', (req, res) => {
  const { id: roomId, playerId } = req.params;
  const patch = req.body; // allowed: { roleId, alive, name }
  const data = readData();
  const room = data.rooms[roomId];
  if (!room) return res.status(404).json({ ok:false, error:'Room not found' });
  const pIndex = room.players.findIndex(p=>p.id===playerId);
  if (pIndex === -1) return res.status(404).json({ ok:false, error:'Player not found' });
  room.players[pIndex] = { ...room.players[pIndex], ...patch };
  writeData(data);
  res.json({ ok:true, player: room.players[pIndex] });
});

// Start game
app.post('/api/room/:id/start', (req, res) => {
  const { id: roomId } = req.params;
  const data = readData();
  const room = data.rooms[roomId];
  if (!room) return res.status(404).json({ ok:false, error:'Room not found' });
  room.status = 'active';
  writeData(data);
  res.json({ ok:true, status: 'active' });
});

// Reset room (delete players, set waiting)
app.post('/api/room/:id/reset', (req, res) => {
  const { id: roomId } = req.params;
  const data = readData();
  const room = data.rooms[roomId];
  if (!room) return res.status(404).json({ ok:false, error:'Room not found' });
  room.players = [];
  room.status = 'waiting';
  writeData(data);
  res.json({ ok:true });
});

// Simple: get room info
app.get('/api/room/:id', (req,res) => {
  const data = readData();
  const room = data.rooms[req.params.id];
  if (!room) return res.status(404).json({ ok:false, error:'Room not found' });
  res.json({ ok:true, room });

  const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

});

// const PORT = process.env.PORT || 4000;
// app.listen(PORT, ()=>console.log('Server running on', PORT));
