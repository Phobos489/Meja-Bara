import { useEffect, useMemo, useState } from 'react'
import { api, rp } from './data.js'

const TIPE = { tempat: 'Di tempat', reservasi: 'Reservasi', antar: 'Antar online', bawa: 'Bawa pulang' }
const JAM = { hour: '2-digit', minute: '2-digit' }
// jam saja bila hari ini, selain itu dengan tanggal
const waktu = ms => {
  const d = new Date(ms), j = d.toLocaleTimeString('id-ID', JAM).replace(':', '.')
  return d.toDateString() === new Date().toDateString() ? j : `${d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}, ${j}`
}

// Satu pesanan lunas. Selama 10 detik sejak dibayar isinya masih bisa dikurangi atau dibatalkan;
// sesudah itu terkunci, tetapi pesanan baru tetap bisa ditambahkan.
export default function KartuPesanan({ p, muatSaya, info, tambah }) {
  // jam server dipakai sebagai acuan, supaya tidak tergantung jam perangkat
  const [akhir, selisih] = useMemo(() => [Date.now() + p.ubahMs, p.sekarang - Date.now()], [p])
  const [, tik] = useState(0)
  const [sibuk, setSibuk] = useState(false)
  const [galat, setGalat] = useState('')
  const [buka, setBuka] = useState(() => p.ubahMs > 0)
  const sisa = Math.max(0, Math.ceil((akhir - Date.now()) / 1000))
  const bisa = sisa > 0
  useEffect(() => {
    const t = setInterval(() => tik(n => n + 1), bisa ? 250 : 5000)
    return () => clearInterval(t)
  }, [bisa])

  const kini = Date.now() + selisih
  // belum: makanan belum mulai dimasak (reservasi menunggu tanggal dan jamnya, bawa pulang menunggu mendekati jam ambil)
  const belum = kini < p.mulai
  const selesai = !belum && kini >= p.siap
  const status = belum
    ? (p.tipe === 'reservasi' ? `Dimasak saat jam reservasi, ${waktu(p.mulai)}` : `Mulai dimasak ${waktu(p.mulai)}`)
    : selesai
      ? (p.tipe === 'antar' ? 'Pesanan dikirim' : p.tipe === 'bawa' ? `Siap diambil pukul ${p.ambil}` : 'Sudah selesai dimasak')
      : `Sedang dimasak, siap sekitar ${waktu(p.siap)}`
  const hijau = selesai && (p.tipe === 'antar' || p.tipe === 'bawa')

  const kirim = async (aksi, badan, pesan) => {
    setSibuk(true); setGalat('')
    try {
      await api(`/pesanan/${p.kode}/${aksi}`, badan)
      if (pesan) info(pesan)
    } catch (e) { setGalat(e.message) }
    await muatSaya()
    setSibuk(false)
  }
  const kurangi = (jenis, id, n) => kirim('ubah', { [jenis]: { [id]: n } })
  const batal = () => kirim('batal', {}, 'Pesanan dibatalkan. Dananya dikembalikan (simulasi).')

  const tujuan = p.tipe === 'antar' ? p.alamat : p.tipe === 'bawa' ? `ambil pukul ${p.ambil}` : `meja ${p.meja}`
  const kontrol = (jenis, i) => bisa && <span className="ubah-pesanan">
    <button disabled={sibuk} onClick={() => kurangi(jenis, i.id, i.jumlah - 1)} aria-label={`Kurangi ${i.nama}`}>−</button>
    <button disabled={sibuk} onClick={() => kurangi(jenis, i.id, 0)} aria-label={`Hapus ${i.nama}`}>✕</button>
  </span>

  return <article className="kartu-pesanan">
    <button className="ringkas" aria-expanded={buka} onClick={() => setBuka(!buka)}>
      <span><b>{TIPE[p.tipe]}</b> · {tujuan}<small className={hijau ? 'kirim' : ''}>{status}</small></span>
      <span><b>{rp(p.total)}</b><i aria-hidden="true">{buka ? '▴' : '▾'}</i></span>
    </button>
    {buka && <div className="rinci-pesanan">
      <ul>
        {p.item.map(i => <li key={i.id}><span>{i.jumlah}× {i.nama}{!belum && <small>± {i.menit} menit</small>}</span><b>{rp(i.harga * i.jumlah)}</b>{kontrol('item', i)}</li>)}
        {p.paket.map(i => <li key={i.id}><span>{i.jumlah}× {i.nama}<small>untuk {i.orang} orang{!belum && ` · ± ${i.menit} menit`}</small></span><b>{rp(i.harga * i.jumlah)}</b>{kontrol('paket', i)}</li>)}
        {p.kemasan > 0 && <li><span>Kemasan</span><b>{rp(p.kemasan)}</b></li>}
        {p.ongkir > 0 && <li><span>Ongkos antar</span><b>{rp(p.ongkir)}</b></li>}
      </ul>
      {p.metode === 'cash' && <p className="catatan-pesanan">Pembayaran: tunai, bayar di kasir</p>}
      {p.catatan && <p className="catatan-pesanan">Catatan: {p.catatan}</p>}
      <div className="masak">
        {belum
          ? <p>{p.tipe === 'reservasi' ? 'Makanan baru dimasak saat jam reservasi' : 'Makanan baru dimasak menjelang jam ambil'}: <b>{waktu(p.mulai)}</b></p>
          : <p>Estimasi masak <b>{p.menit} menit</b>, siap sekitar <b>{waktu(p.siap)}</b></p>}
        {hijau && <p className="kirim">{p.tipe === 'antar' ? 'Pesanan dikirim' : 'Siap diambil'}</p>}
      </div>
      {bisa
        ? <p className="batas">Masih bisa diubah atau dibatalkan: <b>{sisa} detik</b></p>
        : <p className="batas">Pesanan ini sudah tidak bisa diubah atau dihapus.</p>}
      {galat && <p role="alert">{galat}</p>}
      <div className="aksi-pesanan">
        {bisa && <button className="batal" disabled={sibuk} onClick={batal}>Batalkan pesanan</button>}
        <button className="cta" disabled={sibuk} onClick={() => tambah(p.tipe)}>Tambah pesanan lain</button>
      </div>
    </div>}
  </article>
}
