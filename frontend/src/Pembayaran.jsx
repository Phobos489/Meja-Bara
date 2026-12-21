import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { api, rp } from './data.js'

const METODE = [['qris', 'QRIS'], ['va', 'Virtual Account'], ['ewallet', 'E-Wallet'], ['kartu', 'Kartu debit/kredit']]

export default function Pembayaran({ tagihan, onSelesai }) {
  const [metode, setMetode] = useState('')
  const [nomor, setNomor] = useState('')
  const [tahap, setTahap] = useState('pilih') // pilih, bayar, proses, lunas
  const [galat, setGalat] = useState('')
  // data kartu hanya ada di browser dan tidak pernah dikirim ke server
  const [k, setK] = useState({ no: '', exp: '', cvv: '' })
  const [sisa, setSisa] = useState(900)
  useEffect(() => {
    const t = setInterval(() => setSisa(Math.max(0, Math.round((new Date(tagihan.batas) - Date.now()) / 1000))), 1000)
    return () => clearInterval(t)
  }, [tagihan.batas])

  const url = `/tagihan/${tagihan.kode}`
  const pilih = async id => {
    setGalat('')
    try {
      const d = await api(`${url}/metode`, { metode: id }, tagihan.token)
      setMetode(id); setNomor(d.nomor); setTahap('bayar')
    } catch (e) { setGalat(e.message) }
  }
  const bayar = async () => {
    if (metode === 'kartu' && !(/^\d{16}$/.test(k.no.replace(/\s/g, '')) && /^(0[1-9]|1[0-2])\/\d{2}$/.test(k.exp) && /^\d{3}$/.test(k.cvv)))
      return setGalat('Periksa nomor kartu, masa berlaku (BB/TT), dan CVV.')
    setGalat(''); setTahap('proses')
    try {
      if (metode !== 'cash') await new Promise(r => setTimeout(r, 2000))
      await api(`${url}/bayar`, { metode }, tagihan.token)
      setK({ no: '', exp: '', cvv: '' }); setTahap('lunas')
    } catch (e) { setGalat(e.message); setTahap('bayar') }
  }
  const isi = key => e => setK({ ...k, [key]: e.target.value })

  return createPortal(<div className="bayar-latar">
    <div className="bayar" role="dialog" aria-modal="true" aria-label="Pembayaran">
      <header><b>Meja Bara Pay</b><small>Mode simulasi: tidak ada uang yang ditarik. Jangan isi data kartu asli.</small></header>
      <p className="nominal">{rp(tagihan.total)}<small>Tagihan {tagihan.kode.toUpperCase()}</small></p>
      {tahap !== 'lunas' && <p>Selesaikan dalam {Math.floor(sisa / 60)}:{String(sisa % 60).padStart(2, '0')}</p>}
      {tahap === 'pilih' && (tagihan.tunai ? [...METODE, ['cash', 'Tunai (bayar di kasir)']] : METODE).map(([id, n]) => <button key={id} className="opsi" onClick={() => pilih(id)}>{n}<span>›</span></button>)}
      {tahap === 'bayar' && <>
        {metode === 'qris' && <><div className="qr" aria-label="Contoh kode QR">{Array.from({ length: 441 }, (_, i) => <i key={i} className={(i * 7 + Number(nomor[4 + i % 9]) * (i % 13)) % 5 < 2 ? 'h' : ''} />)}</div><p>Pindai dengan aplikasi bank atau e-wallet.</p></>}
        {(metode === 'va' || metode === 'ewallet') && <p>{metode === 'va' ? 'Transfer ke nomor virtual account' : 'Kode pembayaran e-wallet'}<b className="nomor">{nomor}</b></p>}
        {metode === 'cash' && <p>Siapkan uang tunai Rp{tagihan.total.toLocaleString('id-ID')} dan bayar ke kasir. Pesanan langsung diproses setelah kamu menekan tombol di bawah.</p>}
        {metode === 'kartu' && <div className="kartu">
          <input placeholder="Nomor kartu (contoh 4111 1111 1111 1111)" inputMode="numeric" autoComplete="off" maxLength="19" value={k.no} onChange={isi('no')} />
          <input placeholder="BB/TT" autoComplete="off" maxLength="5" value={k.exp} onChange={isi('exp')} />
          <input placeholder="CVV" type="password" autoComplete="off" maxLength="3" value={k.cvv} onChange={isi('cvv')} />
        </div>}
        <button className="cta merah" disabled={!sisa} onClick={bayar}>{metode === 'kartu' ? 'Bayar sekarang' : metode === 'cash' ? 'Pesan sekarang' : 'Saya sudah bayar'}</button>
        <button className="tautan" onClick={() => setTahap('pilih')}>Ganti metode</button>
      </>}
      {tahap === 'proses' && <><div className="putar" /><p>Memverifikasi pembayaran…</p></>}
      {tahap === 'lunas' && <><div className="centang">✓</div><p>{metode === 'cash' ? 'Pesanan diterima. Bayar tunai di kasir.' : 'Pembayaran berhasil'}</p><button className="cta merah" onClick={() => onSelesai(true)}>Selesai</button></>}
      {galat && <p role="alert">{galat}</p>}
      {(tahap === 'pilih' || tahap === 'bayar') && <button className="tautan" onClick={() => onSelesai(false)}>Batalkan</button>}
    </div>
  </div>, document.body)
}
