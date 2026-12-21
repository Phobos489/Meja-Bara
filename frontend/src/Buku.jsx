import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { MENU, rp } from './data.js'
import BukuHp from './BukuHp.jsx'

const KAT = [...new Set(MENU.map(m => m.kat))]
const daftar = i => MENU.filter(m => m.kat === KAT[i])
const HP = '(max-width: 700px)'

const Foto = ({ i }) => <div className="hal hal-kiri">
  <img src={daftar(i)[0].foto} alt={daftar(i)[0].nama} /><h3>{KAT[i]}</h3><small>{i * 2 + 1}</small>
</div>

const Isi = ({ i }) => <div className="hal hal-kanan">
  {daftar(i).map(m => <div className="baris-menu" key={m.id}>
    <b>{m.nama}</b><span>{rp(m.harga)}</span><small>{m.info}</small>
  </div>)}
  <small className="nomor">{i * 2 + 2}</small>
</div>

export default function Buku() {
  const [hal, setHal] = useState(0)
  const [terbuka, setTerbuka] = useState(false)
  const [anim, setAnim] = useState(null)
  const [hp, setHp] = useState(() => matchMedia(HP).matches)
  const diam = useReducedMotion()
  useEffect(() => {
    const q = matchMedia(HP), f = () => { setHp(q.matches); setAnim(null) }
    q.addEventListener('change', f)
    return () => q.removeEventListener('change', f)
  }, [])

  const ke = i => {
    if (anim || i < 0 || i >= KAT.length) return
    if (diam) { setHal(i); setTerbuka(true) }
    else if (!terbuka) { setHal(i); setAnim({ jenis: 'buka' }) }
    else if (i !== hal) setAnim({ jenis: i > hal ? 'maju' : 'mundur', ke: i })
  }
  const tutup = () => !anim && (diam ? setTerbuka(false) : setAnim({ jenis: 'tutup' }))
  const selesai = () => {
    if (!anim) return
    if (anim.jenis === 'buka') setTerbuka(true)
    else if (anim.jenis === 'tutup') setTerbuka(false)
    else setHal(anim.ke)
    setAnim(null)
  }

  const j = anim?.jenis
  const sampulGerak = j === 'buka' || j === 'tutup'
  const sampul = <button className="sampul" onClick={() => ke(hal)}>
    <b>Meja Bara</b><span>Buku menu</span><small>{hp ? 'Ketuk' : 'Klik'} untuk membuka</small>
  </button>
  let lembar = null
  if (j === 'maju') lembar = { depan: <Isi i={hal} />, belakang: <Foto i={anim.ke} />, dari: 0, sampai: -180 }
  else if (j === 'mundur') lembar = { kiri: true, depan: <Foto i={hal} />, belakang: <Isi i={anim.ke} />, dari: 0, sampai: 180 }
  else if (sampulGerak || !terbuka) lembar = { depan: sampul, belakang: <Foto i={hal} />, dari: j === 'tutup' ? -180 : 0, sampai: j === 'buka' ? -180 : 0 }

  const tertutup = !terbuka && !j
  return <section id="buku" className="gelap">
    <h2>Buka buku menu</h2>
    <div className="tab">{KAT.map((k, i) =>
      <button key={k} className={i === (anim?.ke ?? hal) ? 'on' : ''} onClick={() => ke(i)}>{k}</button>)}</div>
    {hp ? <BukuHp {...{ hal, anim, terbuka, sampul, ke, tutup, selesai }} /> : <>
      <div className="panggung">
        <motion.div className="buku3d" initial={false} animate={{ x: tertutup || j === 'tutup' ? '-25%' : '0%' }} transition={{ duration: .9 }}>
          <div className="separuh" style={{ left: 0, visibility: tertutup || sampulGerak ? 'hidden' : 'visible' }}>
            <Foto i={j === 'mundur' ? anim.ke : hal} />
          </div>
          <div className="separuh" style={{ left: '50%', visibility: tertutup ? 'hidden' : 'visible' }}>
            <Isi i={j === 'maju' ? anim.ke : hal} />
          </div>
          {lembar && <motion.div key={j || 'sampul'} className="lembar"
            style={{ left: lembar.kiri ? 0 : '50%', originX: lembar.kiri ? 1 : 0 }}
            initial={{ rotateY: lembar.dari }} animate={{ rotateY: lembar.sampai }}
            transition={{ duration: .9, ease: [.45, .05, .3, 1] }} onAnimationComplete={selesai}>
            <div className="muka">{lembar.depan}</div>
            <div className="muka balik">{lembar.belakang}</div>
          </motion.div>}
        </motion.div>
      </div>
      <div className="tab kendali">
        <button onClick={() => ke(hal - 1)} disabled={!terbuka || hal === 0}>‹ Halaman sebelumnya</button>
        <button onClick={tutup} disabled={!terbuka}>Tutup buku</button>
        <button onClick={() => ke(hal + 1)} disabled={!terbuka || hal === KAT.length - 1}>Halaman berikutnya ›</button>
      </div>
    </>}
  </section>
}
