import { useState } from 'react'

// ── Helpers ──────────────────────────────────────────────────────────────────
export const nameToColor = (name = '') => {
  const colors = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6']
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return colors[Math.abs(h) % colors.length]
}

export const initials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

// ── Avatar ────────────────────────────────────────────────────────────────────
export default function AdminAvatar({ name, picture, size = 36 }) {
  const [err, setErr] = useState(false)
  if (picture && !err)
    return (
      <img
        src={picture}
        alt={name}
        onError={() => setErr(true)}
        style={{ width: size, height: size }}
        className="rounded-full object-cover flex-shrink-0"
      />
    )
  return (
    <div
      style={{ width: size, height: size, background: nameToColor(name) }}
      className="rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 select-none"
    >
      {initials(name)}
    </div>
  )
}
