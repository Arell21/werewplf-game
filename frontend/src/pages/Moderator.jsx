import React, { useEffect, useState } from 'react'
import QRBox from '../components/QRBox'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function Moderator(){
  const [room, setRoom] = useState(null)
  const [players, setPlayers] = useState([])
  const [qrShown, setQrShown] = useState(false)

  async function createRoom(){
    const r = await fetch(`${API}/api/create-room`, { method:'POST' }).then(r=>r.json())
    if(r.ok){ setRoom(r.room); loadPlayers(r.room.id) }
  }
  async function loadPlayers(roomId){
    const res = await fetch(`${API}/api/room/${roomId}/players`).then(r=>r.json())
    if(res.ok){ setPlayers(res.players); setRoom(prev=>({...prev, status: res.status})) }
  }
  async function startGame(){
    if(!room) return;
    await fetch(`${API}/api/room/${room.id}/start`, { method:'POST' }).then(r=>r.json())
    loadPlayers(room.id)
    alert('Game started')
  }
  async function resetRoom(){
    if(!room) return;
    if(!confirm('Reset room?')) return;
    await fetch(`${API}/api/room/${room.id}/reset`, { method:'POST' }).then(r=>r.json())
    loadPlayers(room.id)
  }
  async function editPlayer(p){
    const newRole = prompt('Masukkan role id (contoh: werewolf):', p.roleId)
    if(!newRole) return;
    await fetch(`${API}/api/room/${room.id}/player/${p.id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ roleId: newRole }) })
    loadPlayers(room.id)
  }
  async function eliminate(p){
    if(!confirm('Eliminate '+p.name+'?')) return;
    await fetch(`${API}/api/room/${room.id}/player/${p.id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ alive:false }) })
    loadPlayers(room.id)
  }

  useEffect(()=>{ /* optionally poll every few seconds to refresh players */ 
    let t;
    if(room){
      loadPlayers(room.id);
      t = setInterval(()=> loadPlayers(room.id), 3000); // polling 3s — optional
    }
    return ()=> clearInterval(t)
  }, [room])

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button onClick={createRoom} className="px-3 py-2 bg-gray-700 rounded">Buat Room Baru</button>
        <button onClick={()=> setQrShown(s=>!s)} className="px-3 py-2 bg-gray-700 rounded">{qrShown ? 'Tutup QR' : 'Tampilkan QR'}</button>
        <button onClick={startGame} className="px-3 py-2 bg-red-700 rounded">Mulai Game</button>
        <button onClick={resetRoom} className="px-3 py-2 bg-gray-600 rounded">Reset Room</button>
      </div>

      {room && qrShown && <QRBox value={`${window.location.origin}/player?room=${room.id}`} />}

      <div className="bg-gray-900 p-4 rounded">
        <h3 className="font-semibold">Room: {room ? room.id : '-'}</h3>
        <p className="text-xs text-gray-400">Status: {room?.status}</p>
        <div className="mt-3 grid gap-2">
          {players.length===0 && <div className="text-gray-400">Belum ada pemain</div>}
          {players.map(p=>(
            <div key={p.id} className={`p-2 bg-gray-800 rounded ${p.alive===false ? 'opacity-50' : ''}`}>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-gray-400">Role: {p.roleId}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=> editPlayer(p)} className="px-2 py-1 bg-gray-700 rounded text-sm">Edit</button>
                  <button onClick={()=> eliminate(p)} className="px-2 py-1 bg-red-700 rounded text-sm">Elim</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
