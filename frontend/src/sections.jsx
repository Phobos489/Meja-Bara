import { useState } from 'react'
import { MENU, PAKET_MAKAN, rp } from './data.js'

const posisi = (i, n, r) => ({
  left: `${50 + r * Math.cos(i / n * 2 * Math.PI - Math.PI / 2)}%`,
  top: `${50 + r * Math.sin(i / n * 2 * Math.PI - Math.PI / 2)}%`,
})

export function Susun({ cart, ubah, kosongkan, paket, setPaket }) {
  const pm = PAKET_MAKAN.find(p => p.id === paket.makan)
  const [pesan, setPesan] = useState(false)
  const [catatan, setCatatan] = useState('')
  const isi = MENU.filter(m => cart[m.id])
  const sub = isi.reduce((a, m) => a + m.harga * cart[m.id], 0) + (pm?.harga || 0)
  const pajak = Math.round(sub * 0.1)
  return <section id="susun">
    <h2>Susun mejamu sendiri</h2>
    <div className="susun">
      <div className="meja kayu">
        {!isi.length && <p>Meja masih kosong. Pilih hidangan.</p>}
        {isi.map((m, i) => <button key={m.id} className="piring" style={posisi(i, isi.length, isi.length > 1 ? 31 : 0)}
          onClick={() => ubah(m.id, -1)} aria-label={`Kurangi ${m.nama}`}>
          <img src={m.foto} alt="" /><i>{cart[m.id]}</i>
        </button>)}
      </div>
      <ul>{MENU.map(m => <li key={m.id}>
        <img src={m.foto} alt="" />
        <span>{m.nama}<small>{rp(m.harga)}</small></span>
        <button onClick={() => ubah(m.id, -1)} disabled={!cart[m.id]} aria-label={`Kurangi ${m.nama}`}>−</button>
        <b>{cart[m.id] || 0}</b>
        <button onClick={() => { ubah(m.id, 1); setPesan(false) }} aria-label={`Tambah ${m.nama}`}>+</button>
      </li>)}</ul>
      <aside>
        <h3>Tagihan</h3>
        {isi.map(m => <p key={m.id}><span>{cart[m.id]}× {m.nama}</span><span>{rp(m.harga * cart[m.id])}</span></p>)}
        {pm && <p><span>{pm.nama} <button onClick={() => setPaket({ ...paket, makan: null })} aria-label="Hapus paket">✕</button></span><span>{rp(pm.harga)}</span></p>}
        <p><span>Pajak 10%</span><span>{rp(pajak)}</span></p>
        <p className="total"><span>Total</span><span>{rp(sub + pajak)}</span></p>
        <label className="catatan">Catatan untuk dapur (boleh dikosongkan)
          <textarea rows="3" maxLength={200} value={catatan} onChange={e => setCatatan(e.target.value)} placeholder="Contoh: tidak pedas, es dipisah" />
        </label>
        <button className="cta" disabled={!sub} onClick={() => { setPesan({ catatan: catatan.trim() }); setCatatan(''); setPaket({ ...paket, makan: null }); kosongkan() }}>Pesan sekarang</button>
        {pesan && !sub && <div role="status">Pesanan tercatat (simulasi).{pesan.catatan && <p>Catatan: {pesan.catatan}</p>}</div>}
      </aside>
    </div>
  </section>
}

