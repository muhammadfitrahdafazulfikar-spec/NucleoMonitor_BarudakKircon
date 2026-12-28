import { laporanAwal } from '../shared/data.js'

export default function mockApi() {
  let laporan = structuredClone(laporanAwal)

  return {
    name: 'nucleomonitor-laporan-api-mock',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
        if (pathname !== '/api/laporan' && !pathname.startsWith('/api/laporan/')) return next()

        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        const kirim = (status, data) => {
          response.statusCode = status
          response.end(JSON.stringify(data))
        }
        const bacaBody = () => new Promise((resolve, reject) => {
          let isi = ''
          request.on('data', (bagian) => { isi += bagian })
          request.on('end', () => {
            try {
              resolve(isi ? JSON.parse(isi) : {})
            } catch {
              reject(new Error('Body harus berisi JSON yang valid.'))
            }
          })
          request.on('error', reject)
        })

        try {
          if (request.method === 'GET' && pathname === '/api/laporan') {
            return kirim(200, laporan)
          }

          if (request.method === 'PUT' && pathname === '/api/laporan') {
            const isi = await bacaBody()
            if (!Array.isArray(isi)) return kirim(400, { message: 'Body harus berupa daftar laporan.' })
            laporan = isi
            return kirim(200, laporan)
          }

          if (request.method === 'POST' && pathname === '/api/laporan') {
            const itemBaru = await bacaBody()
            if (!itemBaru.id || !itemBaru.kategori) {
              return kirim(400, { message: 'ID dan kategori laporan wajib diisi.' })
            }
            if (laporan.some((item) => item.id.toLowerCase() === itemBaru.id.toLowerCase())) {
              return kirim(409, { message: 'ID laporan sudah digunakan.' })
            }
            laporan = [...laporan, itemBaru]
            return kirim(201, itemBaru)
          }

          const id = decodeURIComponent(pathname.slice('/api/laporan/'.length))
          const indeks = laporan.findIndex((item) => item.id === id)
          if (indeks < 0) return kirim(404, { message: 'Laporan tidak ditemukan.' })

          if (request.method === 'PATCH') {
            const perubahan = await bacaBody()
            if (!['Ditinjau', 'Menunggu Tinjauan'].includes(perubahan.status)) {
              return kirim(400, { message: 'Status tinjauan tidak valid.' })
            }
            laporan = laporan.map((item) => item.id === id ? { ...item, status: perubahan.status } : item)
            return kirim(200, laporan[indeks])
          }

          if (request.method === 'DELETE') {
            laporan = laporan.filter((item) => item.id !== id)
            return kirim(200, { id })
          }

          return kirim(405, { message: 'Metode request tidak didukung.' })
        } catch (error) {
          return kirim(400, { message: error.message })
        }
      })
    },
  }
}
