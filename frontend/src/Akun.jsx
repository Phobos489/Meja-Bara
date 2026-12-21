import { useEffect, useState } from 'react'
import { api } from './data.js'
import KartuPesanan from './KartuPesanan.jsx'

export default function Akun({ saya, muatSaya, buka, setBuka, info, tambah }) {
  const [mode, setMode] = useState('masuk')
  const [f, setF] = useState({ nama: '', hp: '', sandi: '' })
  const [galat, setGalat] = useState('')
  const isi = k => e => setF({ ...f, [k]: e.target.value })
  const kirim = async e => {
    e.preventDefault(); setGalat('')
    try {
      await api(`/${mode}`, f); await muatSaya()
      setF({ nama: '', hp: '', sandi: '' }); setBuka(false)
    } catch (err) { setGalat(err.message) }
  }
  const keluar = async () => { await api('/keluar', {}); await muatSaya(); setBuka(false) }
  const a = saya.akun
  // Esc menutup dialog
  useEffect(() => {
    if (!buka) return
    const k = e => e.key === 'Escape' && setBuka(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [buka, setBuka])
  return <>
    <button className="tombol-akun" onClick={() => { setBuka(true); muatSaya() }}>{a ? a.nama : 'Masuk'}</button>
    {buka && <div className="bayar-latar"><div className={a ? 'bayar akun-dlg' : 'bayar'} role="dialog" aria-modal="true" aria-label="Akun">
      {a ? <>
        <div className="akun-kepala"><b>{a.nama}</b><small>{a.hp}</small><button className="tutup-x" onClick={() => setBuka(false)} aria-label="Tutup">✕</button></div>
        <div className="akun-isi">
        <b>Reservasi aktif</b>{saya.reservasi?.length ? saya.reservasi.map(r => <p key={r.kode}>Meja {r.meja}, {r.tanggal} pukul {r.jam}</p>) : <p>Belum ada.</p>}
        <b>Pesanan terakhir</b>{saya.pesanan?.length ? saya.pesanan.map(p => <KartuPesanan key={p.kode} {...{ p, muatSaya, info, tambah }} />) : <p>Belum ada.</p>}
        </div>
        <div className="akun-kaki">
          <button className="cta merah" onClick={keluar}>Keluar</button>
          <button className="tautan" onClick={() => setBuka(false)}>Tutup</button>
        </div>
      </> : <form onSubmit={kirim} className="form-akun">
        <b>{mode === 'masuk' ? 'Masuk' : 'Buat akun'}</b>
        {mode === 'daftar' && <input required placeholder="Nama" maxLength="80" value={f.nama} onChange={isi('nama')} />}
        <input required type="tel" placeholder="Nomor HP" value={f.hp} onChange={isi('hp')} />
        <input required type="password" placeholder="Kata sandi (min. 8)" minLength="8" maxLength="72" value={f.sandi} onChange={isi('sandi')} />
        {galat && <p role="alert">{galat}</p>}
        <button className="cta merah">{mode === 'masuk' ? 'Masuk' : 'Daftar'}</button>
        <button type="button" className="tautan" onClick={() => setMode(mode === 'masuk' ? 'daftar' : 'masuk')}>{mode === 'masuk' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}</button>
      </form>}
      {!a && <button className="tautan" onClick={() => setBuka(false)}>Tutup</button>}
    </div></div>}
  </>
}
