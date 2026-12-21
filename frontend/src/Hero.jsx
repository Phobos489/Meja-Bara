import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import RotatingText from './reactbits/RotatingText.jsx'
import CircularText from './reactbits/CircularText.jsx'
import Magnet from './reactbits/Magnet.jsx'
import { MENU, rp } from './data.js'

const PILIHAN = MENU.slice(0, 6)
const JUDUL = ['Rendang', 'Nasi Goreng', 'Mie Udang', 'Sate Ayam', 'Soto Ayam', 'Gado-Gado']
const mod = i => ((i % 6) + 6) % 6
const pegas = { type: 'spring', stiffness: 70, damping: 16 }

export default function Hero({ ubah }) {
  const [putar, setPutar] = useState(0)
  const judul = useRef(null)
  const idx = mod(-putar)
  const m = PILIHAN[idx]
  const ke = p => { setPutar(p); judul.current?.jumpTo(mod(-p)) }
  return <header id="atas" className="hero">
    <h1><RotatingText ref={judul} texts={JUDUL} auto={false} staggerDuration={0.025} splitLevelClassName="potong" /></h1>
    <div className="stempel"><CircularText text="DIMASAK DI ATAS ARANG • " size={150} fontSize={15} spinDuration={18} /></div>
    <motion.div className="lazy" initial={{ y: 200, rotate: -120 }} animate={{ y: 0, rotate: putar * 60 }} transition={pegas}
      onPanEnd={(_, i) => Math.abs(i.offset.x) > 40 && ke(putar + Math.sign(i.offset.x))}>
      {PILIHAN.map((d, i) => {
        const a = i * Math.PI / 3 - Math.PI / 2
        return <motion.button key={d.id} aria-label={d.nama} className="saji"
          style={{ left: `${50 + 36 * Math.cos(a)}%`, top: `${50 + 36 * Math.sin(a)}%` }}
          animate={{ rotate: -putar * 60, scale: i === idx ? 1.12 : .82 }} transition={pegas}
          onTap={() => { const s = mod(-i - putar); ke(putar + (s > 3 ? s - 6 : s)) }}>
          <img src={d.foto} alt="" draggable={false} />
        </motion.button>
      })}
    </motion.div>
    <button className="geser kiri-g" onClick={() => ke(putar + 1)} aria-label="Hidangan sebelumnya">‹</button>
    <button className="geser kanan-g" onClick={() => ke(putar - 1)} aria-label="Hidangan berikutnya">›</button>
    <motion.div className="info" key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <p>{m.info}</p>
      <strong>{rp(m.harga)}</strong>
      <Magnet padding={60} magnetStrength={4}><button className="cta merah" onClick={() => ubah(m.id, 1)}>Taruh di meja</button></Magnet>
    </motion.div>
  </header>
}
