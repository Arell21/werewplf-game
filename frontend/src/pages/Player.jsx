import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const roles = [
  "Werewolf","Villager","Seer","Guardian","Impression Seer","Drunk","Hunter","Major","King","Harlot",
  "Bomberman","Great Shaman","Doctor","Lycan","Wolfman","Cursed","Tough Guy","Lone Wolf","Sorcerer","Gunner",
  "Beholder","Traitor","Blacksmith","Mason","Orphan","Thief","Psychopath","Vampire","Ghost","Politicant",
  "Spellcaster","Disease","Lover"
];

export default function Player(){
  const [params] = useSearchParams();
  const initialRoom = params.get('room') || ''
  const [roomId, setRoomId] = useState(initialRoom)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [sent, setSent] = useState(false)
  const [roomInfo, setRoomInfo] = useState(null)

  async function fetchRoom(){
    if(!roomId) return;
    const r = await fetch(`${API}/api/room/${roomId}`).then(r=>r.json())
    if(r.ok) setRoomInfo(r.room)
    else setRoomInfo(null)
  }

  useEffect(()=>{ fetchRoom() }, [roomId])

  async function submit(e){
    e?.preventDefault()
    if(!roomId || !name || !role) return alert('Isi semua field')
    const res = await fetch(`${API}/api/join-room`, { method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ roomId, name, roleId: role })
    }).then(r=>r.json())
    if(res.ok){ setSent(true); fetchRoom() }
    else alert(res.error || 'Gagal')
  }

  // When room active & sent -> show role & description
  if(sent && roomInfo?.status === 'active'){
    // find player's entry by name + role simple heuristic (in production use id tracking)
    const my = (roomInfo.players || []).slice().reverse().find(p => p.name === name && p.roleId === role)
    return (
      <div className="bg-gray-900 p-6 rounded">
        <h2 className="text-xl font-bold">Game Dimulai</h2>
        <p className="text-gray-300 mt-2">Role kamu:</p>
        <div className="mt-3 bg-gray-800 p-4 rounded">
          <div className="text-lg font-semibold">{my?.roleId || role}</div>
          <div className="text-sm text-gray-400 mt-2">Deskripsi: Nanti di isi</div>
        </div>
      </div>
    )
  }

  if(sent && roomInfo?.status !== 'active'){
    return (
      <div className="bg-gray-900 p-6 rounded">
        <h2 className="font-bold text-xl">Terima kasih — Data terkirim</h2>
        <p className="text-gray-300 mt-2">Menunggu moderator memulai game...</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 p-6 rounded">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex flex-col">
          <span className="text-xs text-gray-300">Room ID</span>
          <input value={roomId} onChange={e=>setRoomId(e.target.value)} className="px-3 py-2 rounded bg-gray-800" placeholder="misal WAB12" />
        </label>
        <button onClick={fetchRoom} type="button" className="px-3 py-2 bg-gray-700 rounded text-sm">Cek Room</button>

        <label className="flex flex-col">
          <span className="text-xs text-gray-300">Nama</span>
          <input value={name} onChange={e=>setName(e.target.value)} className="px-3 py-2 rounded bg-gray-800" placeholder="Nama kamu" />
        </label>

        <label className="flex flex-col">
          <span className="text-xs text-gray-300">Pilih Role</span>
          <select value={role} onChange={e=>setRole(e.target.value)} className="px-3 py-2 rounded bg-gray-800">
            <option value="">-- pilih role --</option>
            {roles.map(r=> <option key={r} value={r.toLowerCase().replace(/\s+/g,'_')}>{r}</option>)}
          </select>
        </label>

        <div className="flex gap-2">
          <button className="px-4 py-2 bg-red-700 rounded">Kirim ke Moderator</button>
          <button type="button" onClick={()=>{ setName(''); setRole('') }} className="px-4 py-2 bg-gray-700 rounded">Reset</button>
        </div>
      </form>
    </div>
  )
}
