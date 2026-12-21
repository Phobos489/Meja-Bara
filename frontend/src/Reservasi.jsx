import PilihMeja from './PilihMeja.jsx'
import Pembayaran from './Pembayaran.jsx'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PAKET_RESV, MEJA, TARIF, api, rp } from './data.js'

const JAM = ['12.00', '13.00', '18.00', '19.00', '20.00']
// i = 1 berarti besok; reservasi hari ini tidak diterima
const teks = (i, o, bahasa = 'id-ID') => { const d = new Date(); d.setDate(d.getDate() + i); return d.toLocaleDateString(bahasa, o) }

export default function Reservasi({ paket, pilihPaket, onPesan, akun, minta }) {
  const [f, setF] = useState({ tgl: 1, jam: '19.00', tamu: 2 })
  const [pilih, setPilih] = useState('')
  const [terisiDb, setTerisiDb] = useState([])
  const [tagihan, setTagihan] = useState(null)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [versi, setVersi] = useState(0)
  const [bukti, setBukti] = useState('')

  const pr = PAKET_RESV.find(p => p.id === paket.resv)
  const wajib = pr.orang
  const min = wajib || pr.min || 1
  const tamu = wajib || Math.max(min, f.tamu)
  const ukuran = tamu <= 2 ? 2 : tamu <= 4 ? 4 : 6
  const iso = teks(f.tgl, undefined, 'en-CA')
  useEffect(() => {
    let batal = false
    api(`/meja-terisi?tanggal=${iso}&jam=${f.jam}`).then(d => { if (!batal) setTerisiDb(d.map(x => x.kode)) }).catch(e => setGalat(e.message))
    return () => { batal = true }
  }, [iso, f.jam, versi])
  const terisi = id => terisiDb.includes(id)
  const bebas = MEJA.filter(m => m.kursi === ukuran && !terisi(m.id))
  const meja = bebas.find(m => m.id === pilih)
  const biaya = pr.harga || TARIF[ukuran]
  const ubah = baru => { setF({ ...f, ...baru }); setBukti(''); setGalat('') }
  const tanggal = teks(f.tgl, { weekday: 'long', day: 'numeric', month: 'long' })

  const kirim = async e => {
    e.preventDefault()
    if (!akun) return minta()
    if (!meja || sibuk) return
    setSibuk(true); setGalat('')
    try {
      const t = await api('/reservasi', { nama: '', tanggal: iso, jam: f.jam, tamu, meja: meja.id, paket: paket.resv })
      setTagihan({ ...t, data: { meja: meja.id, kursi: meja.kursi, nama: akun.nama, tanggal, jam: f.jam, biaya: t.total, kode: t.kode, token: t.token } })
    } catch (err) { setGalat(err.message) }
    setSibuk(false); setVersi(v => v + 1)
  }
  const selesai = lunas => {
    if (lunas) {
      const d = tagihan.data
      onPesan(d); setPilih('')
      setBukti(`Meja ${d.meja} lunas untuk ${d.tanggal} pukul ${d.jam}, atas nama ${d.nama}.`)
    }
    setTagihan(null); setVersi(v => v + 1)
  }

  return <section id="reservasi" className="resv">
    <h2>Reservasi meja</h2>
    <p className="catat">Paling cepat untuk besok. Satu meja untuk satu rombongan. Biaya reservasi dibayar di muka dan hangus jika tidak datang.</p>
    <div className="resv-grid">
      <div>
        <p className="sisa" aria-live="polite"><b>{bebas.length}</b> meja {ukuran} orang tersedia<small>{tanggal}, pukul {f.jam}</small></p>
        <PilihMeja {...{ ukuran, terisi }} pilih={meja?.id} onPilih={id => { setPilih(id); setBukti('') }} />
      </div>
      <form className="nota" onSubmit={kirim}>
        <p>Pilih tanggal</p>
        <div className="hari">{Array.from({ length: 14 }, (_, n) => n + 1).map(i =>
          <button type="button" key={i} className={f.tgl === i ? 'chip on' : 'chip'} onClick={() => ubah({ tgl: i })}>
            <small>{teks(i, { weekday: 'short' })}</small><b>{teks(i, { day: 'numeric' })}</b><small>{teks(i, { month: 'short' })}</small>
          </button>)}</div>
        <p>Pilih jam</p>
        <div className="jam">{JAM.map(j => <button type="button" key={j} className={f.jam === j ? 'chip on' : 'chip'} onClick={() => ubah({ jam: j })}>{j}</button>)}</div>
        <label>Paket reservasi<select value={paket.resv} onChange={e => { pilihPaket('resv', e.target.value); setBukti('') }}>
          {PAKET_RESV.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}</select></label>
        <div className="atur-tamu"><span>Jumlah tamu{wajib ? ' (sesuai paket)' : ''}</span>
          <button type="button" onClick={() => ubah({ tamu: tamu - 1 })} disabled={!!wajib || tamu <= min} aria-label="Kurangi tamu">−</button>
          <b>{tamu}</b>
          <button type="button" onClick={() => ubah({ tamu: tamu + 1 })} disabled={!!wajib || tamu >= 6} aria-label="Tambah tamu">+</button></div>
        <p>Atas nama: <b>{akun ? akun.nama : '(masuk dulu)'}</b></p>
        <div className="sobek" />
        <p className="rinci"><span>Meja</span><span>{meja?.id || 'belum dipilih'}</span></p>
        <p className="rinci"><b>Biaya reservasi</b><b>{rp(biaya)}</b></p>
        <button className="cta merah" disabled={sibuk || (!!akun && !meja)}>{akun ? 'Pesan dan bayar' : 'Masuk untuk reservasi'}</button>
        <p role="status">{galat || bukti || (!bebas.length ? 'Meja ukuran ini penuh. Pilih jadwal lain.' : !meja ? 'Pilih meja di denah.' : '')}</p>
        <AnimatePresence>{bukti && <motion.div className="cap" aria-hidden="true" initial={{ scale: 3, opacity: 0, rotate: -35 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} exit={{ opacity: 0 }}>Dipesan</motion.div>}</AnimatePresence>
      </form>
    </div>
    {tagihan && <Pembayaran tagihan={tagihan} onSelesai={selesai} />}
  </section>
}
