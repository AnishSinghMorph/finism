// Builds src/pages/contact/india-official.json: India's official outline (all of Jammu and Kashmir and Ladakh) in
// longitude/latitude, light enough for the Contact globe. Run once when the source data changes:
//   node scripts/india-official.mjs path/to/india.topo.json
// Source: github.com/udit-001/india-maps-data (topojson/india.json, MIT), the same as scripts/india-map.mjs.
import { readFileSync, writeFileSync } from 'node:fs'
import { merge } from 'topojson-client'

const topo = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const india = merge(topo, topo.objects.states.geometries)
// keep points at least ~0.06 degrees apart (a few km: finer than the globe can show), rounded to 0.01 degrees
const TOL = 0.06
const ring = (r) => {
  const out = [r[0]]
  for (const p of r.slice(1, -1)) { const q = out[out.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= TOL) out.push(p) }
  out.push(r[r.length - 1])
  return out.length >= 4 ? out.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]) : null
}
const coordinates = india.coordinates.map((poly) => poly.map(ring).filter(Boolean)).filter((poly) => poly.length)
const geo = { type: 'MultiPolygon', coordinates }
writeFileSync('src/pages/contact/india-official.json', JSON.stringify(geo))
console.log(`polygons ${coordinates.length}, points ${coordinates.flat(2).length}, ${(JSON.stringify(geo).length / 1024).toFixed(1)} KB`)
