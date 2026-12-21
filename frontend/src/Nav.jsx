import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion'

const LINK = [['buku', 'Buku menu'], ['paket', 'Paket'], ['susun', 'Susun meja'], ['reservasi', 'Reservasi']]

export default function Nav({ jumlah, go }) {
  const { scrollY } = useScroll()
  const [kecil, setKecil] = useState(false)
  const [buka, setBuka] = useState(false)
  const [aktif, setAktif] = useState('')
  useMotionValueEvent(scrollY, 'change', y => setKecil(y > 60))
  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAktif(e.target.id)), { rootMargin: '-45% 0px -50%' })
    document.querySelectorAll('header, section[id]').forEach(el => o.observe(el))
    return () => o.disconnect()
  }, [])
  const pergi = id => { setBuka(false); go(id) }
  return <>
    <motion.nav initial={false} animate={{
      width: kecil ? '94%' : '100%', maxWidth: kecil ? 780 : 3000, top: kecil ? 12 : 0, borderRadius: kecil ? 99 : 0,
      boxShadow: kecil ? '0 0 0 1px rgba(255,255,255,.25), 0 10px 28px rgba(0,0,0,.5)' : '0 0 0 0px rgba(255,255,255,0), 0 10px 28px rgba(0,0,0,0)',
      backgroundColor: kecil || buka ? 'rgba(29,26,23,1)' : 'rgba(29,26,23,0)',
    }} transition={{ type: 'spring', stiffness: 200, damping: 28 }}>
      <button className="logo" onClick={() => { setBuka(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Meja Bara</button>
      <div className="links">{LINK.map(([id, t]) => <button key={id} onClick={() => pergi(id)}>
        {aktif === id && <motion.span layoutId="pil" className="pil" />}<span>{t}</span></button>)}</div>
      <button className="keranjang" onClick={() => pergi('susun')}>
        Meja <motion.b key={jumlah} initial={{ scale: 1.8 }} animate={{ scale: 1 }}>{jumlah}</motion.b>
      </button>
      <button className="burger" aria-label="Buka navigasi" aria-expanded={buka} onClick={() => setBuka(!buka)}>
        <motion.i animate={buka ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} />
        <motion.i animate={buka ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} />
      </button>
    </motion.nav>
    <AnimatePresence>{buka && <motion.div className="layar"
      initial={{ clipPath: 'circle(0% at 92% 5%)' }} animate={{ clipPath: 'circle(150% at 92% 5%)' }} exit={{ clipPath: 'circle(0% at 92% 5%)' }} transition={{ duration: .5 }}>
      {LINK.map(([id, t], i) => <motion.button key={id} initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: .15 + i * .07 }} onClick={() => pergi(id)}>{t}</motion.button>)}
    </motion.div>}</AnimatePresence>
  </>
}
