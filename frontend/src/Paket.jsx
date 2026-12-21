import { motion } from 'framer-motion'
import { PAKET_RESV, PAKET_MAKAN, TARIF, rp } from './data.js'

export default function Paket({ paket, pilihPaket, go }) {
  return <section id="paket">
    <h2>Pilih paket</h2>
    <h3>Makanan dan minuman</h3>
    <div className="pk-makan">{PAKET_MAKAN.map(p => {
      const n = paket.makan[p.id] || 0
      return <motion.article key={p.id} whileHover={{ y: -6 }} className={n ? 'on' : ''}>
        <b>{p.nama}</b><span>Untuk {p.orang} orang</span><p>{p.isi}</p><s>{rp(p.normal)}</s><strong>{rp(p.harga)}</strong>
        <div className="qty"><button disabled={!n} onClick={() => pilihPaket('makan', p.id, -1)} aria-label={`Kurangi ${p.nama}`}>−</button><b>{n}</b>
          <button onClick={() => pilihPaket('makan', p.id, 1)} aria-label={`Tambah ${p.nama}`}>+</button></div>
      </motion.article>
    })}</div>
    <h3>Reservasi</h3>
    <div className="pk-resv">{PAKET_RESV.map(p =>
      <button key={p.id} className={paket.resv === p.id ? 'on' : ''} aria-pressed={paket.resv === p.id} onClick={() => { pilihPaket('resv', p.id); go('reservasi') }}>
        <b>{p.nama}</b><span>{p.info}</span><strong>{p.harga ? rp(p.harga) : `${rp(TARIF[2])} - ${rp(TARIF[6])}`}</strong>
      </button>)}</div>
  </section>
}
