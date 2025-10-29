import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Moderator from './pages/Moderator'
import Player from './pages/Player'

export default function App(){
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-gray-800 text-white">
      <header className="p-4 max-w-4xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-700 rounded-full flex items-center justify-center">W</div>
          <div>
            <h1 className="font-bold">Werewolf Helper</h1>
            <p className="text-xs text-gray-400">Moderator & Player</p>
          </div>
        </div>
        <nav className="flex gap-2">
          <Link to="/moderator" className="px-3 py-1 bg-gray-800 rounded">Moderator</Link>
          <Link to="/player" className="px-3 py-1 bg-gray-800 rounded">Player</Link>
        </nav>
      </header>
      <main className="py-6 max-w-4xl mx-auto">
        <Routes>
          <Route path="/" element={<div className="p-6 bg-gray-900 rounded">Selamat datang! Pilih Moderator atau Player.</div>} />
          <Route path="/moderator" element={<Moderator/>} />
          <Route path="/player" element={<Player/>} />
        </Routes>
      </main>
    </div>
  )
}
