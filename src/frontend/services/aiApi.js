export async function parseLaporanAI(deskripsi, token) {
  let response;

  try {
    response = await fetch("/ai/parse-laporan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ deskripsi }),
    });
  } catch {
    throw new Error(
      "Backend AI tidak dapat dihubungi. Pastikan NestJS sedang berjalan.",
    );
  }

  const hasil = await response.json();

  if (!response.ok) {
    throw new Error(hasil.message || "Gagal membuat draft laporan dengan AI.");
  }

  return hasil.data;
}
