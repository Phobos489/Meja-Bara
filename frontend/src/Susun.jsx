import Pembayaran from './Pembayaran.jsx'
import { useEffect, useState } from 'react'
import { MENU, MEJA, PAKET_MAKAN, api, rp } from './data.js'

const TIPE = [['tempat', 'Di tempat'], ['reservasi', 'Reservasi'], ['antar', 'Antar online'], ['bawa', 'Bawa pulang']]
// jam ambil diketik (19.30 atau 19:30): paling cepat 1 jam dari sekarang (WIB), dalam jam buka 11.00-22.00
const cekAmbil = s => {
  const m = /^([01]?\d|2[0-3])[.:]([0-5]\d)$/.exec(s.trim())
  if (!m) return 'Ketik jam ambil, contoh 19.30.'
  const t = +m[1] * 60 + +m[2], n = new Date(Date.now() + 7 * 3600e3), kini = n.getUTCHours() * 60 + n.getUTCMinutes()
  if (t < 660 || t > 1320) return 'Jam ambil harus antara 11.00 dan 22.00.'
  if (t < kini + 60) return 'Jam ambil paling cepat 1 jam dari sekarang.'
  return ''
}
const posisi = (i, n) => {
  const a = i / n * 2 * Math.PI - Math.PI / 2, r = n > 1 ? 31 : 0
  return { left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` }
}

export default function Susun({ cart, ubah, kosongkan, paket, pilihPaket, reservasi, go, akun, minta, muatSaya, mejaSaya, lompat }) {
  const [tipe, setTipe] = useState('tempat')
  const [d, setD] = useState({ meja: '', nama: '', hp: '', alamat: '', ambil: '', catatan: '' })
  const [tagihan, setTagihan] = useState(null)
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [terisi, setTerisi] = useState([])
  // dari tombol "Tambah pesanan lain": buka tipe pesanan yang sama
  useEffect(() => { if (lompat) setTipe(lompat.tipe) }, [lompat])
  useEffect(() => { api('/meja-terisi').then(d => setTerisi(d.map(x => x.kode))).catch(() => {}) }, [tipe, tagihan, reservasi])
  const set = k => e => setD({ ...d, [k]: e.target.value })
  const pk = PAKET_MAKAN.filter(p => paket.makan[p.id]).map(p => ({ ...p, n: paket.makan[p.id] }))
  const isi = MENU.filter(m => cart[m.id])
  const porsi = isi.reduce((a, m) => a + cart[m.id], 0) + pk.reduce((a, p) => a + p.orang * p.n, 0)
  const makanan = isi.reduce((a, m) => a + m.harga * cart[m.id], 0) + pk.reduce((a, p) => a + p.harga * p.n, 0)
  const kemasan = tipe === 'antar' || tipe === 'bawa' ? porsi * 2000 : 0
  const ongkir = tipe === 'antar' && porsi ? 12000 : 0
  const total = makanan + kemasan + ongkir

  const mejaBebas = MEJA.filter(m => !terisi.includes(m.id))
  // pelanggan yang sudah memesan di tempat tetap di mejanya: pesanan tambahan masuk ke meja itu
  const meja = mejaSaya ? MEJA.find(m => m.id === mejaSaya) : mejaBebas.find(m => m.id === d.meja)
  const kurang = !porsi ? 'Pilih hidangan atau paket dulu.'
    : tipe === 'tempat' ? (!meja && 'Pilih nomor meja.')
    : tipe === 'reservasi' ? (!reservasi && 'Buat reservasi meja dulu.')
    : !akun ? false
    : (tipe === 'antar' && !d.alamat.trim() && 'Isi alamat antar.') || (tipe === 'bawa' && cekAmbil(d.ambil))

  const pesan = async () => {
    setSibuk(true); setGalat('')
    try {
      const t = await api('/pesanan', { tipe, meja: meja?.id || '', nama: '', hp: '', alamat: d.alamat, ambil: d.ambil, catatan: d.catatan,
        paket: paket.makan, item: cart, reservasiKode: reservasi?.kode || '' })
      setTagihan({ ...t, tunai: tipe === 'tempat' })
    } catch (err) { setGalat(err.message) }
    setSibuk(false)
  }
  const selesai = lunas => {
    if (lunas) {
      setD({ ...d, catatan: '' }); pk.forEach(p => pilihPaket('makan', p.id, -p.n)); kosongkan(); muatSaya()
    }
    setTagihan(null)
  }
  const tambah = (id, n) => ubah(id, n)

  return <section id="susun">
    <h2>Susun mejamu sendiri</h2>
    <div className="susun">
      <div className="meja kayu">
        {!isi.length && <p>Meja masih kosong. Pilih hidangan.</p>}
        {isi.map((m, i) => <button key={m.id} className="piring" style={posisi(i, isi.length)} onClick={() => tambah(m.id, -1)} aria-label={`Kurangi ${m.nama}`}>
          <img src={m.foto} alt="" /><i>{cart[m.id]}</i>
        </button>)}
      </div>
      <ul>{MENU.map(m => <li key={m.id}>
        <img src={m.foto} alt="" />
        <span>{m.nama}<small>{rp(m.harga)}</small></span>
        <button onClick={() => tambah(m.id, -1)} disabled={!cart[m.id]} aria-label={`Kurangi ${m.nama}`}>−</button>
        <b>{cart[m.id] || 0}</b>
        <button onClick={() => tambah(m.id, 1)} aria-label={`Tambah ${m.nama}`}>+</button>
      </li>)}</ul>
      <aside className="isian">
        <h3>Tagihan</h3>
        <div className="tipe">{TIPE.map(([id, t]) => <button key={id} className={tipe === id ? 'on' : ''} onClick={() => setTipe(id)}>{t}</button>)}</div>
        {tipe === 'tempat' && mejaSaya && <p>Kamu sedang di meja {mejaSaya}. Pesanan baru akan diantar ke meja ini.</p>}
        {tipe === 'tempat' && !mejaSaya && <label>Nomor meja<select value={meja?.id || ''} onChange={set('meja')}>
          <option value="">Pilih meja kosong</option>{mejaBebas.map(m => <option key={m.id} value={m.id}>{m.id}, {m.kursi} orang</option>)}</select></label>}
        {tipe === 'reservasi' && (reservasi ? <p>Meja {reservasi.meja}, {reservasi.tanggal}, {reservasi.jam}. Biaya reservasi {rp(reservasi.biaya)} sudah lunas.</p>
          : <button className="cta merah" onClick={() => go('reservasi')}>Buat reservasi</button>)}
        {(tipe === 'antar' || tipe === 'bawa') && akun && <p>Pemesan: {akun.nama} ({akun.hp})</p>}
        {tipe === 'antar' && <label>Alamat<textarea rows="2" value={d.alamat} onChange={set('alamat')} /></label>}
        {tipe === 'bawa' && <label>Jam ambil<input inputMode="numeric" autoComplete="off" maxLength="5" placeholder="Contoh 19.30" value={d.ambil} onChange={set('ambil')} /><small>Diketik, paling cepat 1 jam dari sekarang, sebelum tutup 22.00.</small></label>}
        {isi.map(m => <p key={m.id}><span>{cart[m.id]}× {m.nama}</span><span>{rp(m.harga * cart[m.id])}</span></p>)}
        {pk.map(p => <p key={p.id}><span>{p.n}× {p.nama} <button onClick={() => pilihPaket('makan', p.id, -p.n)} aria-label={`Hapus ${p.nama}`}>✕</button></span><span>{rp(p.harga * p.n)}</span></p>)}
        {kemasan > 0 && <p><span>Kemasan</span><span>{rp(kemasan)}</span></p>}
        {ongkir > 0 && <p><span>Ongkos antar</span><span>{rp(ongkir)}</span></p>}
        <p className="total"><span>Total</span><span>{rp(total)}</span></p>
        <label>Catatan (boleh dikosongkan)<textarea rows="2" maxLength="200" value={d.catatan} onChange={set('catatan')} placeholder="Contoh: sambal dipisah" /></label>
        <button className="cta" disabled={sibuk || !!kurang} onClick={akun ? pesan : minta}>{akun ? 'Pesan dan bayar' : 'Masuk untuk memesan'}</button>
        {galat && <p role="alert">{galat}</p>}
        {tagihan && <Pembayaran tagihan={tagihan} onSelesai={selesai} />}
        {kurang && <p role="status">{kurang}</p>}
      </aside>
    </div>
  </section>
}
