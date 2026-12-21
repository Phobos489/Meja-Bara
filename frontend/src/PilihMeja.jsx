import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MEJA, TARIF, rp } from './data.js'

const ZONA = { 2: 'Tepi jendela', 4: 'Ruang tengah', 6: 'Ruang keluarga' }

// kartu meja 3D dengan sorot cahaya yang mengikuti kursor
export default function PilihMeja({ ukuran, terisi, pilih, onPilih }) {
  const [miring, setMiring] = useState(null)
  const gerak = id => e => {
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
    e.currentTarget.style.setProperty('--x', `${x * 100}%`)
    e.currentTarget.style.setProperty('--y', `${y * 100}%`)
    setMiring({ id, rx: (.5 - y) * 18, ry: (x - .5) * 18 })
  }
  return <div className="lantai">
    <div className="zona-tab">{Object.entries(ZONA).map(([k, n]) => <span key={k} className={+k === ukuran ? 'on' : ''}>
      {+k === ukuran && <motion.i layoutId="pil" />}<b>{n}</b><small>{k} kursi · {rp(TARIF[k])}</small></span>)}</div>
    <AnimatePresence mode="wait"><motion.div key={ukuran} className="petak" initial="a" animate="b" exit={{ opacity: 0, x: -30 }} variants={{ b: { transition: { staggerChildren: .06 } } }}>
      {MEJA.filter(m => m.kursi === ukuran).map(m => {
        const penuh = terisi(m.id), on = pilih === m.id, t = miring?.id === m.id ? miring : null
        return <motion.button type="button" key={m.id} disabled={penuh} aria-pressed={on} aria-label={`Meja ${m.id}${penuh ? ', terisi' : ''}`}
          className={`kartu-meja${on ? ' on' : ''}`} variants={{ a: { opacity: 0, y: 30, scale: .8 }, b: { opacity: 1, y: 0, scale: 1 } }}
          style={{ rotateX: t?.rx || 0, rotateY: t?.ry || 0, transformPerspective: 600 }}
          whileTap={{ scale: .94 }} onPointerMove={gerak(m.id)} onPointerLeave={() => setMiring(null)} onClick={() => onPilih(on ? '' : m.id)}>
          <span className="bundar">{Array.from({ length: m.kursi }, (_, i) => <motion.i key={i} style={{ rotate: i * 360 / m.kursi }} animate={{ y: on ? -3 : 0 }} />)}
            <motion.em animate={on ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: .7 }}>{m.id}</motion.em></span>
          <small>{penuh ? 'Terisi' : on ? '✓ Pilihanmu' : 'Tersedia'}</small>
        </motion.button>
      })}
    </motion.div></AnimatePresence>
  </div>
}
