const img = import.meta.glob('./img/*.webp', { eager: true, import: 'default' })
export const MENU = [], PAKET_RESV = [], PAKET_MAKAN = [], MEJA = [], TARIF = {}
export const rp = n => 'Rp' + n.toLocaleString('id-ID')
// perkiraan memasak (menit): hidangan terlama + 1 menit tiap 2 porsi berikutnya. Sama dengan perhitungan di server.
export const estimasi = (terlama, porsi) => terlama + Math.floor(Math.max(0, porsi - 1) / 2)

export async function api(url, body, token) {
  const r = await fetch('/api' + url, body && { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { 'X-Token': token }) }, body: JSON.stringify(body) })
  const d = await r.json().catch(() => null)
  if (!r.ok || !d) throw new Error(d?.galat || 'Server tidak dapat dihubungi.')
  return d
}

export async function muat() {
  const d = await api('/katalog')
  MENU.push(...d.menu.map(x => ({ ...x, foto: img[`./img/${x.id}.webp`] })))
  PAKET_RESV.push(...d.paketResv); PAKET_MAKAN.push(...d.paketMakan); MEJA.push(...d.meja)
  d.tarif.forEach(t => { TARIF[t.kursi] = t.tarif })
}
