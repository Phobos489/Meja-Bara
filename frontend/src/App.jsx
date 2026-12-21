import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Nav from './Nav.jsx'
import Hero from './Hero.jsx'
import Buku from './Buku.jsx'
import Reservasi from './Reservasi.jsx'
import Paket from './Paket.jsx'
import ScrollVelocity from './reactbits/ScrollVelocity.jsx'
import { MENU } from './data.js'
import Susun from './Susun.jsx'
import Akun from './Akun.jsx'
import Footer from './Footer.jsx'
import { api } from './data.js'

export default function App() {
  const [cart, setCart] = useState({})
  const [paket, setPaket] = useState({ resv: 'reguler', makan: {} })
  const [saya, setSaya] = useState({ akun: null })
  const [bukaAkun, setBukaAkun] = useState(false)
  const muatSaya = () => api('/saya').then(setSaya).catch(() => {})
  useEffect(() => { muatSaya() }, [])
  const akun = saya.akun, reservasi = saya.reservasi?.[0] || null
  const minta = () => setBukaAkun(true)
  // meja yang sedang dipakai akun ini (pesanan di tempat, 2 jam terakhir): pesanan berikutnya masuk ke meja yang sama
  const mejaSaya = saya.pesanan?.find(p => p.aktif)?.meja || ''
  const [lompat, setLompat] = useState(null)
  // jenis 'resv': pilih satu. jenis 'makan': tambah/kurangi jumlah (d)
  const pilihPaket = (jenis, id, d = 1) => setPaket(p => {
    if (jenis === 'resv') return { ...p, resv: id }
    const makan = { ...p.makan, [id]: Math.min(100, Math.max(0, (p.makan[id] || 0) + d)) }
    if (!makan[id]) delete makan[id]
    return { ...p, makan }
  })
  const [toast, setToast] = useState('')
  const rel = useRef(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(t)
  }, [toast])
  const ubah = (id, d) => setCart(c => {
    if (d > 0) setToast(`${MENU.find(m => m.id === id).nama} sudah di meja`)
    const n = { ...c, [id]: Math.max(0, (c[id] || 0) + d) }
    if (!n[id]) delete n[id]
    return n
  })
  const jumlah = [...Object.values(cart), ...Object.values(paket.makan)].reduce((a, b) => a + b, 0)
  const go = id => document.getElementById(id).scrollIntoView({ behavior: 'smooth' })
  const tambah = tipe => { setLompat({ tipe }); setBukaAkun(false); go('susun') }
  return <>
    <Nav jumlah={jumlah} go={go} />
    <Hero ubah={ubah} />
    <div className="marquee"><ScrollVelocity texts={['Dimasak di atas arang', 'Bumbu diulek setiap pagi']} velocity={60} separator="✦" outlineAlternate fontSize="clamp(2.4rem,6vw,4.5rem)" /></div>
    <Buku />
    <Paket {...{ paket, pilihPaket, go }} />
    <Susun {...{ paket, pilihPaket, reservasi, go, akun, minta, muatSaya, mejaSaya, lompat }} cart={cart} ubah={ubah} kosongkan={() => setCart({})} />
    <div className="galeri" ref={rel}><motion.div drag="x" dragConstraints={rel}>{MENU.map((m, i) =>
      <motion.figure key={m.id} style={{ rotate: i % 2 ? 3 : -3 }} whileHover={{ rotate: 0, y: -12 }}><img src={m.foto} alt={m.nama} draggable={false} /><figcaption>{m.nama}</figcaption></motion.figure>)}</motion.div></div>
    <Reservasi {...{ paket, pilihPaket, akun, minta }} onPesan={muatSaya} />
    <Akun {...{ saya, muatSaya, tambah }} info={setToast} buka={bukaAkun} setBuka={setBukaAkun} />
    <Footer />
    <AnimatePresence>{toast && <motion.div role="status" className="toast" initial={{ y: 80, x: '-50%' }} animate={{ y: 0, x: '-50%' }} exit={{ y: 80, x: '-50%' }}>{toast}</motion.div>}</AnimatePresence>
  </>
}
