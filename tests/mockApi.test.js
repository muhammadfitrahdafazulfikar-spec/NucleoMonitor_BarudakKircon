
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createServer } from 'vite'
import request from 'supertest'
import mockApi from '../src/backend/mockApi.js'

let server

beforeEach(async () => {
  server = await createServer({
    configFile: false,
    plugins: [mockApi()],
    server: {
      middlewareMode: true,
    },
    appType: 'custom',
  })
})

afterEach(async () => {
  await server?.close()
})

describe('Pengujian API Laporan NucleoMonitor', () => {
  it('GET - berhasil mengambil seluruh laporan', async () => {
    const response = await request(server.middlewares)
      .get('/api/laporan')

    expect(response.status).toBe(200)
    expect(Array.isArray(response.body)).toBe(true)
    expect(response.body.length).toBe(3)
  })

  it('POST - berhasil menambahkan laporan baru', async () => {
    const laporanBaru = {
      id: 'LAP-004',
      kategori: 'Kualitas Udara',
      tanggal: '1 Januari 2027',
      status: 'Menunggu Tinjauan',
      deskripsi: 'Pengujian laporan baru.',
      pengukuran: { pm25: 15 },
    }

    const response = await request(server.middlewares)
      .post('/api/laporan')
      .send(laporanBaru)

    expect(response.status).toBe(201)
    expect(response.body.id).toBe('LAP-004')
  })

  it('POST - menolak laporan tanpa ID dan kategori', async () => {
    const response = await request(server.middlewares)
      .post('/api/laporan')
      .send({ deskripsi: 'Laporan tanpa identitas.' })

    expect(response.status).toBe(400)
    expect(response.body.message).toContain('ID dan kategori')
  })

  it('POST - menolak ID laporan yang sudah digunakan', async () => {
    const response = await request(server.middlewares)
      .post('/api/laporan')
      .send({
        id: 'LAP-001',
        kategori: 'Kualitas Udara',
      })

    expect(response.status).toBe(409)
    expect(response.body.message).toContain('sudah digunakan')
  })

  it('PUT - menolak body yang bukan array', async () => {
    const response = await request(server.middlewares)
      .put('/api/laporan')
      .send({ id: 'LAP-004' })

    expect(response.status).toBe(400)
  })

  it('PATCH - berhasil mengubah status laporan', async () => {
    const response = await request(server.middlewares)
      .patch('/api/laporan/LAP-001')
      .send({ status: 'Menunggu Tinjauan' })

    expect(response.status).toBe(200)
    expect(response.body.status).toBe('Menunggu Tinjauan')
  })

  it('PATCH - menolak status yang tidak valid', async () => {
    const response = await request(server.middlewares)
      .patch('/api/laporan/LAP-001')
      .send({ status: 'Selesai' })

    expect(response.status).toBe(400)
    expect(response.body.message).toContain('tidak valid')
  })

  it('DELETE - berhasil menghapus laporan', async () => {
    const response = await request(server.middlewares)
      .delete('/api/laporan/LAP-001')

    expect(response.status).toBe(200)
    expect(response.body.id).toBe('LAP-001')

    const daftar = await request(server.middlewares)
      .get('/api/laporan')

    expect(daftar.body).toHaveLength(2)
  })

  it('GET - mengembalikan 404 untuk laporan yang tidak ditemukan', async () => {
    const response = await request(server.middlewares)
      .get('/api/laporan/ID-TIDAK-ADA')

    expect(response.status).toBe(404)
  })
})
