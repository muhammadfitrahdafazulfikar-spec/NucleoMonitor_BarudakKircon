// App mengatur state bersama dan menentukan halaman yang sedang ditampilkan.
// App adalah komponen utama yang menghubungkan navigasi dan halaman.
// Halaman laporan disimpan di localStorage supaya tetap ada setelah browser dimuat ulang.
import { useEffect, useRef, useState } from 'react';
import Navbar from './components/NavBar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import Fasilitas from './pages/Fasilitas';
import Pemantauan from './pages/pemantauan';
import Laporan from './pages/Laporan';
import { laporanAwal } from '../shared/data';
import {
  ambilLaporanApi,
  hapusLaporanApi,
  simpanSemuaLaporanApi,
  tambahLaporanApi,
  ubahStatusLaporanApi,
  ambilPemantauanApi,
  ambilFasilitasApi,
} from './services/laporanApi';

const kunciLaporan = 'nucleo-laporan';
const kunciLaporanFasilitas = 'nucleo-laporan-fasilitas';

function bacaArrayLocalStorage(kunci) {
  try {
    const tersimpan = localStorage.getItem(kunci);
    if (!tersimpan) return null;
    const data = JSON.parse(tersimpan);
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

// Ambil laporan dari browser. Kalau belum ada, gunakan data awal.
function ambilLaporanTersimpan() {
  const laporanUtama = bacaArrayLocalStorage(kunciLaporan);
  const laporanFasilitasTersimpan = bacaArrayLocalStorage(kunciLaporanFasilitas) ?? [];
  if (!laporanUtama && laporanFasilitasTersimpan.length === 0) return null;

  const semuaLaporan = new Map((laporanUtama ?? []).map((item) => [item.id, item]));
  laporanFasilitasTersimpan.forEach((item) => semuaLaporan.set(item.id, item));
  return [...semuaLaporan.values()];
}

function gabungkanLaporan(laporanApi, laporanLokal) {
  const semuaLaporan = new Map(laporanApi.map((item) => [item.id, item]));
  laporanLokal.forEach((item) => semuaLaporan.set(item.id, item));
  return [...semuaLaporan.values()];
}

function ambilLaporan() {
  return ambilLaporanTersimpan() ?? laporanAwal;
}

function simpanLaporanLokal(laporanBaru) {
  localStorage.setItem(kunciLaporan, JSON.stringify(laporanBaru));
  localStorage.setItem(kunciLaporanFasilitas, JSON.stringify(
    laporanBaru.filter((item) => item.jenisLaporan === 'Fasilitas' || item.detailFasilitas),
  ));
}

export default function App() {
  const [halaman, setHalaman] = useState('Dashboard');
  const [laporan, setLaporan] = useState(ambilLaporan);
  const [fasilitas, setFasilitas] = useState([]);
  const [dataPemantauan, setDataPemantauan] = useState([]);
  const laporanRef = useRef(laporan);
  const [statusApi, setStatusApi] = useState({ loading: true, error: '' });

  async function muatLaporan() {
    setStatusApi({ loading: true, error: '' });
    try {
      const [dariApi, fasilitasApi, pemantauanApi] = await Promise.all([
        ambilLaporanApi(), ambilFasilitasApi(), ambilPemantauanApi(),
      ]);
      const tersimpan = ambilLaporanTersimpan();
      const hasil = tersimpan ? gabungkanLaporan(dariApi, tersimpan) : dariApi;
      laporanRef.current = hasil;
      setLaporan(hasil);
      setFasilitas(fasilitasApi);
      setDataPemantauan(pemantauanApi);
      simpanLaporanLokal(hasil);
      if (tersimpan) await simpanSemuaLaporanApi(hasil);
      await muatDataTurunan();
      setStatusApi({ loading: false, error: '' });
    } catch (error) {
      setStatusApi({ loading: false, error: error.message });
    }
  }

  useEffect(() => {
    muatLaporan();
  }, []);

  const fasilitasTerbaru = fasilitas;
  const fasilitasDitinjau = fasilitas.filter((item) => item.laporanDitinjau);

  function perbaruiLaporan(laporanBaru) {
    laporanRef.current = laporanBaru;
    setLaporan(laporanBaru);
    simpanLaporanLokal(laporanBaru);
  }

  async function simpanSemuaLaporan(laporanBaru) {
    const hasil = await simpanSemuaLaporanApi(laporanBaru);
    perbaruiLaporan(hasil);
    await muatDataTurunan();
  }

  async function muatDataTurunan() {
    const [fasilitasApi, pemantauanApi] = await Promise.all([ambilFasilitasApi(), ambilPemantauanApi()]);
    setFasilitas(fasilitasApi);
    setDataPemantauan(pemantauanApi);
  }

  async function tambahLaporan(laporanBaru) {
    const tersimpan = await tambahLaporanApi(laporanBaru);
    perbaruiLaporan([...laporanRef.current, tersimpan]);
    await muatDataTurunan();
  }

  async function ubahStatusLaporan(id, status) {
    const diperbarui = await ubahStatusLaporanApi(id, status);
    perbaruiLaporan(laporanRef.current.map((item) => item.id === id ? diperbarui : item));
    await muatDataTurunan();
  }

  async function hapusLaporan(id) {
    await hapusLaporanApi(id);
    perbaruiLaporan(laporanRef.current.filter((item) => item.id !== id));
    await muatDataTurunan();
  }

  // Tampilkan halaman sesuai menu yang dipilih.
  function tampilkanHalaman() {
    if (halaman === 'Data Fasilitas') {
      return <Fasilitas fasilitas={fasilitasTerbaru} fasilitasDitinjau={fasilitasDitinjau} />;
    }

    if (halaman === 'Pemantauan Lingkungan') {
      return <Pemantauan pemantauan={dataPemantauan} laporan={laporan} />;
    }

    if (halaman === 'Laporan Pemantauan') {
      return (
        <Laporan
          laporan={laporan}
          setLaporan={simpanSemuaLaporan}
          tambahLaporanApi={tambahLaporan}
          ubahStatusApi={ubahStatusLaporan}
          hapusLaporanApi={hapusLaporan}
          fasilitas={fasilitas}
        />
      );
    }

    return (
      <Dashboard
        fasilitas={fasilitasDitinjau}
        pemantauan={dataPemantauan}
        laporan={laporan}
        pindahHalaman={setHalaman}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <Navbar halaman={halaman} pindahHalaman={setHalaman} />

      <main className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-8 md:py-10">
        {statusApi.loading && (
          <p className="rounded border border-sky-200 bg-sky-50 p-4 text-sky-900" role="status">
            Memuat data dari backend NestJS...
          </p>
        )}
        {statusApi.error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-red-200 bg-red-50 p-4 text-red-900" role="alert">
            <p>Gagal memuat atau menyinkronkan laporan: {statusApi.error}</p>
            <button className="rounded border border-red-300 px-3 py-2 font-semibold" onClick={muatLaporan} type="button">
              Coba lagi
            </button>
          </div>
        )}
        {tampilkanHalaman()}

        <p className="rounded border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <strong>Catatan:</strong> Semua informasi dan angka merupakan data simulasi untuk pembelajaran.
        </p>
      </main>

      <Footer />
    </div>
  );
}



