import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

// Ubah data restoran di sini saja. Alamat dan kontak di bawah masih contoh.
const INFO = {
  nama: 'Meja Bara',
  alamat: ['Jl. Contoh Raya No. 12', 'Kebayoran Baru, Jakarta Selatan 12120'],
  peta: 'https://www.google.com/maps/search/?api=1&query=Jl.+Contoh+Raya+No.+12+Kebayoran+Baru+Jakarta',
  telepon: ['(021) 555-0123', '+62215550123'],
  wa: ['0812-3456-7890', '6281234567890'],
  email: 'halo@mejabara.example',
  instagram: ['@mejabara', 'https://instagram.com/mejabara'],
  buka: 11, tutup: 22, // jam buka setiap hari, WIB
}
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const jam = n => `${String(n).padStart(2, '0')}.00`

// hari dan jam sekarang di WIB, tidak tergantung zona waktu perangkat
const kiniWIB = () => {
  const d = new Date(Date.now() + 7 * 3600e3)
  return { hari: d.getUTCDay(), menit: d.getUTCHours() * 60 + d.getUTCMinutes() }
}

const masuk = { hidden: { opacity: 0, y: 28 }, tampil: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 90, damping: 18 } } }
const susul = { hidden: {}, tampil: { transition: { staggerChildren: .12 } } }

export default function Footer() {
  const [kini, setKini] = useState(kiniWIB)
  useEffect(() => {
    const t = setInterval(() => setKini(kiniWIB()), 30000)
    return () => clearInterval(t)
  }, [])
  const buka = kini.menit >= INFO.buka * 60 && kini.menit < INFO.tutup * 60
  const sisa = buka ? INFO.tutup * 60 - kini.menit : 0
  const catatan = buka
    ? (sisa <= 60 ? `Tutup ${sisa} menit lagi` : `Tutup pukul ${jam(INFO.tutup)}`)
    : `Buka ${kini.menit < INFO.buka * 60 ? 'hari ini' : 'besok'} pukul ${jam(INFO.buka)}`

  return <motion.footer className="kaki" id="kontak" variants={susul} initial="hidden" whileInView="tampil" viewport={{ once: true, amount: .2 }}>
    <motion.div className="kaki-merek" variants={masuk}>
      <b>{INFO.nama}</b>
      <p>Masakan arang dan bumbu ulek, dimasak segar setiap hari.</p>
      <span className={'status ' + (buka ? 'buka' : 'tutup')} role="status">
        <i aria-hidden="true" />{buka ? 'Buka sekarang' : 'Tutup sekarang'}<small>{catatan}</small>
      </span>
    </motion.div>

    <div className="kaki-grid">
      <motion.section variants={masuk} aria-labelledby="k-jam">
        <h3 id="k-jam">Jam buka</h3>
        <div className="jam-daftar">
          {HARI.map((h, i) => <div key={h} className={'jam-baris' + (i === kini.hari ? ' hari-ini' : '')}>
            {i === kini.hari && <motion.span layoutId="hari-ini" className="sorot" transition={{ type: 'spring', stiffness: 200, damping: 26 }} />}
            <span>{h}{i === kini.hari && <em> · hari ini</em>}</span><span>{jam(INFO.buka)} – {jam(INFO.tutup)}</span>
          </div>)}
        </div>
      </motion.section>

      <motion.section variants={masuk} aria-labelledby="k-alamat">
        <h3 id="k-alamat">Alamat</h3>
        <address>{INFO.alamat.map(a => <span key={a}>{a}</span>)}</address>
        <motion.a className="kaki-tombol" href={INFO.peta} target="_blank" rel="noopener noreferrer" whileHover={{ y: -3 }} whileTap={{ scale: .96 }}>Buka di Google Maps <span aria-hidden="true">↗</span></motion.a>
      </motion.section>

      <motion.section variants={masuk} aria-labelledby="k-kontak">
        <h3 id="k-kontak">Kontak</h3>
        <div className="kontak-daftar">
          {[['Telepon', INFO.telepon[0], `tel:${INFO.telepon[1]}`], ['WhatsApp', INFO.wa[0], `https://wa.me/${INFO.wa[1]}`],
            ['Email', INFO.email, `mailto:${INFO.email}`], ['Instagram', INFO.instagram[0], INFO.instagram[1]]].map(([n, t, h]) =>
            <motion.a key={n} href={h} {...(h.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} whileHover={{ x: 6 }}>
              <small>{n}</small><span>{t}</span>
            </motion.a>)}
        </div>
      </motion.section>
    </div>

    <motion.div className="kaki-bawah" variants={masuk}>
      <span>© {new Date().getFullYear()} {INFO.nama}. Restoran contoh.</span>
      <motion.button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} whileHover={{ y: -3 }} whileTap={{ scale: .95 }}>Kembali ke atas ↑</motion.button>
    </motion.div>
  </motion.footer>
}
