import { motion } from 'framer-motion'

const buat = (huruf, jumlah, kursi) => Array.from({ length: jumlah }, (_, i) => ({ id: `${huruf}${i + 1}`, kursi }))
const AREA = [
  { nama: 'Tepi jendela, 2 kursi', kelas: 'jendela', meja: buat('A', 6, 2) },
  { nama: 'Ruang tengah, 4 kursi', kelas: 'tengah', meja: buat('B', 6, 4) },
  { nama: 'Meja panjang, 6 kursi', kelas: 'panjang', meja: buat('C', 3, 6) },
]
export const MEJA = AREA.flatMap(a => a.meja)

// posisi pusat kursi pada bidang 100 x 80
const KURSI = {
  2: [[20, 40], [80, 40]],
  4: [[50, 10], [50, 70], [17, 40], [83, 40]],
  6: [[28, 13], [50, 13], [72, 13], [28, 67], [50, 67], [72, 67]],
}

function Gambar({ kursi }) {
  return <svg viewBox="0 0 100 80" aria-hidden="true">
    {KURSI[kursi].map(([x, y]) => <rect key={`${x}-${y}`} className="sv-kursi" x={x - 8} y={y - 8} width="16" height="16" rx="6" />)}
    {kursi === 2 ? <circle className="sv-meja" cx="50" cy="40" r="23" />
      : <rect className="sv-meja" x={kursi === 4 ? 26 : 15} y="21" width={kursi === 4 ? 48 : 70} height="38" rx="7" />}
    {KURSI[kursi].map(([x, y]) => <circle key={`${x}-${y}`} className="sv-piring" r="4.5"
      cx={50 + (x - 50) * (y === 40 ? .46 : 1)} cy={40 + (y - 40) * .42} />)}
  </svg>
}

export default function Denah({ terisi, dipilih, klik }) {
  return <div className="lantai">
    <div className="kaca" aria-hidden="true"><i /><i /><i /><i /></div>
    {AREA.map(a => <div key={a.kelas} className="area">
      <h4>{a.nama}</h4>
      <div className="baris-meja">{a.meja.map(m => {
        const penuh = terisi(m.id), on = dipilih.includes(m.id)
        return <motion.button type="button" key={m.id} disabled={penuh} aria-pressed={on} aria-label={`Meja ${m.id}, ${m.kursi} kursi${penuh ? ', terisi' : ''}`}
          className={`meja-sv${on ? ' on' : ''}`} whileHover={penuh ? {} : { y: -4 }} whileTap={{ scale: .93 }} onClick={() => klik(m.id)}>
          <Gambar kursi={m.kursi} />
          <span><b>{m.id}</b> {penuh ? 'Terisi' : on ? 'Dipilih' : 'Kosong'}</span>
        </motion.button>
      })}</div>
    </div>)}
    <div className="dapur">Dapur arang dan pintu masuk</div>
  </div>
}
