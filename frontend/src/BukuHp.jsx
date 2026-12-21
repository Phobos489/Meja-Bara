import { motion } from 'framer-motion'
import { MENU, rp } from './data.js'

const KAT = [...new Set(MENU.map(m => m.kat))]

function Halaman({ i }) {
  const list = MENU.filter(m => m.kat === KAT[i])
  return <div className="hp-hal">
    <div className="hp-kepala">
      <h3>{KAT[i]}</h3>
      <motion.img src={list[0].foto} alt={list[0].nama} draggable={false} animate={{ rotate: 360 }} transition={{ duration: 40, ease: 'linear', repeat: Infinity }} />
    </div>
    {list.map(m => <div className="hp-baris" key={m.id}>
      <img src={m.foto} alt="" draggable={false} />
      <span><b>{m.nama}</b><small>{m.info}</small><em>{rp(m.harga)}</em></span>
    </div>)}
    <small className="hp-nomor">{i + 1} / {KAT.length}</small>
  </div>
}

export default function BukuHp({ hal, anim, terbuka, sampul, ke, tutup, selesai }) {
  const j = anim?.jenis
  const hal_ = i => <Halaman i={i} />
  let lembar = null
  if (j === 'maju') lembar = { isi: hal_(hal), dari: 0, sampai: -180 }
  else if (j === 'mundur') lembar = { isi: hal_(anim.ke), dari: -180, sampai: 0 }
  else if (j === 'buka') lembar = { isi: sampul, dari: 0, sampai: -180 }
  else if (j === 'tutup') lembar = { isi: sampul, dari: -180, sampai: 0 }
  else if (!terbuka) lembar = { isi: sampul, dari: 0, sampai: 0 }

  const geser = (_, { offset }) => {
    if (Math.abs(offset.x) < 50 || Math.abs(offset.x) < Math.abs(offset.y)) return
    if (offset.x < 0) ke(terbuka ? hal + 1 : hal)
    else if (terbuka) hal === 0 ? tutup() : ke(hal - 1)
  }
  return <>
    <motion.div className="hp-panggung" onPanEnd={geser}>
      <div style={{ height: '100%', visibility: !terbuka && !j ? 'hidden' : 'visible' }}>{hal_(j === 'maju' ? anim.ke : hal)}</div>
      {lembar && <motion.div key={j || 'sampul'} className="hp-lembar" style={{ originX: 0 }}
        initial={{ rotateY: lembar.dari }} animate={{ rotateY: lembar.sampai }}
        transition={{ duration: .8, ease: [.45, .05, .3, 1] }} onAnimationComplete={selesai}>
        <div className="muka">{lembar.isi}</div>
        <div className="muka balik kertas" />
      </motion.div>}
    </motion.div>
    <div className="hp-kendali">
      <button onClick={() => ke(hal - 1)} disabled={!terbuka || hal === 0} aria-label="Halaman sebelumnya">‹</button>
      <button className="hp-tutup" onClick={() => terbuka ? tutup() : ke(hal)}>{terbuka ? 'Tutup buku' : 'Buka buku'}</button>
      <button onClick={() => ke(hal + 1)} disabled={!terbuka || hal === KAT.length - 1} aria-label="Halaman berikutnya">›</button>
    </div>
    <p className="hp-petunjuk">Geser halaman ke kiri atau kanan untuk membaliknya.</p>
  </>
}
