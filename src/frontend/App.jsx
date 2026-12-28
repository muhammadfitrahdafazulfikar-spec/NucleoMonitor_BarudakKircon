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
import { fasilitas, laporanAwal } from '../shared/data';
import { urutkanLaporanTerbaru } from './utils/tanggalLaporan';
import {
  ambilLaporanApi,
  hapusLaporanApi,
  simpanSemuaLaporanApi,
  tambahLaporanApi,
  ubahStatusLaporanApi,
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
  const laporanRef = useRef(laporan);
  const [statusApi, setStatusApi] = useState({ loading: true, error: '' });

  async function muatLaporan() {
    setStatusApi({ loading: true, error: '' });
    try {
      const dariApi = await ambilLaporanApi();
      const tersimpan = ambilLaporanTersimpan();
      const hasil = tersimpan ? gabungkanLaporan(dariApi, tersimpan) : dariApi;
      laporanRef.current = hasil;
      setLaporan(hasil);
      simpanLaporanLokal(hasil);
      if (tersimpan) await simpanSemuaLaporanApi(hasil);
      setStatusApi({ loading: false, error: '' });
    } catch (error) {
      setStatusApi({ loading: false, error: error.message });
    }
  }

  useEffect(() => {
    muatLaporan();
  }, []);

  const definisiVariabel = {
    pm25: { jenis: 'Udara', parameter: 'PM2.5' },
    phAir: { jenis: 'Air', parameter: 'pH air' },
    phTanah: { jenis: 'Tanah', parameter: 'pH tanah' },
  };
  const variabelPerKategori = {
    'Kualitas Udara': 'pm25',
    'Kualitas Air': 'phAir',
    'Kualitas Tanah': 'phTanah',
  };
  const laporanLingkunganDitinjau = urutkanLaporanTerbaru(
    laporan.filter((item) => item.status === 'Ditinjau'),
  );
  const nilaiTerbaruPerParameter = new Map();
  laporanLingkunganDitinjau.forEach((item) => {
    const kunci = variabelPerKategori[item.kategori];
    const nilai = item.pengukuran?.[kunci];
    if (kunci && definisiVariabel[kunci] && nilai !== '' && nilai !== null && nilai !== undefined
      && !nilaiTerbaruPerParameter.has(kunci)) {
      nilaiTerbaruPerParameter.set(kunci, { laporan: item, nilai });
    }
  });
  const dataDariLaporan = Object.keys(definisiVariabel)
    .filter((kunci) => nilaiTerbaruPerParameter.has(kunci))
    .map((kunci) => {
      const { laporan: item, nilai } = nilaiTerbaruPerParameter.get(kunci);
      const variabel = definisiVariabel[kunci];
      return {
        id: item.id,
        jenis: variabel.jenis,
        parameter: variabel.parameter,
        nilai,
        aktivitas: item.deskripsi || 'Pengukuran dari laporan',
      };
    });
  const dataPemantauan = dataDariLaporan;
  const fasilitasTerbaru = fasilitas.map((item) => {
    const laporanTerbaruDitinjau = urutkanLaporanTerbaru(laporan).find((laporanItem) => (
      laporanItem.status === 'Ditinjau' && laporanItem.detailFasilitas?.fasilitasId === item.id
    ));
    if (!laporanTerbaruDitinjau) return item;

    const detail = laporanTerbaruDitinjau.detailFasilitas;
    return {
      ...item,
      status: detail.statusOperasional || item.status,
      kapasitas: detail.dayaKeluaran != null ? `${detail.dayaKeluaran} MW` : item.kapasitas,
      suhuPendingin: detail.suhuPendingin ?? item.suhuPendingin,
      waktuPembaruan: laporanTerbaruDitinjau.tanggal,
      deskripsiPembaruan: laporanTerbaruDitinjau.deskripsi,
      laporanDitinjau: true,
    };
  });
  const fasilitasDitinjau = fasilitasTerbaru.filter((item) => item.laporanDitinjau);

  function perbaruiLaporan(laporanBaru) {
    laporanRef.current = laporanBaru;
    setLaporan(laporanBaru);
    simpanLaporanLokal(laporanBaru);
  }

  async function simpanSemuaLaporan(laporanBaru) {
    const hasil = await simpanSemuaLaporanApi(laporanBaru);
    perbaruiLaporan(hasil);
  }

  async function tambahLaporan(laporanBaru) {
    const tersimpan = await tambahLaporanApi(laporanBaru);
    perbaruiLaporan([...laporanRef.current, tersimpan]);
  }

  async function ubahStatusLaporan(id, status) {
    const diperbarui = await ubahStatusLaporanApi(id, status);
    perbaruiLaporan(laporanRef.current.map((item) => item.id === id ? diperbarui : item));
  }

  async function hapusLaporan(id) {
    await hapusLaporanApi(id);
    perbaruiLaporan(laporanRef.current.filter((item) => item.id !== id));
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
            Memuat laporan dari API mock...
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



