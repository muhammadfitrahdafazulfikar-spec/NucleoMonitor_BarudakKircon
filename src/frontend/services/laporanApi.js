async function requestApi(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('API NestJS tidak dapat dihubungi. Pastikan backend berjalan di port 3000.');
  }

  const hasil = await response.json();
  if (!response.ok) throw new Error(hasil.message || `Permintaan gagal (${response.status}).`);
  return hasil;
}

export function ambilLaporanApi() {
  return requestApi('/api/laporan');
}

export function simpanSemuaLaporanApi(laporan) {
  return requestApi('/api/laporan', {
    method: 'PUT',
    body: JSON.stringify(laporan),
  });
}

export function tambahLaporanApi(laporan) {
  return requestApi('/api/laporan', {
    method: 'POST',
    body: JSON.stringify(laporan),
  });
}

export function ubahStatusLaporanApi(id, status) {
  return requestApi(`/api/laporan/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function hapusLaporanApi(id) {
  return requestApi(`/api/laporan/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function ambilPemantauanApi() {
  return requestApi('/api/pemantauan');
}

export function ambilFasilitasApi() {
  return requestApi('/api/fasilitas');
}
