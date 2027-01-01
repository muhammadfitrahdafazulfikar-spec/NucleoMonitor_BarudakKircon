import { useState } from "react";
import { loginAI } from "../services/authApi";
import { parseLaporanAI } from "../services/aiApi";

const gayaInput =
  "mt-2 block w-full rounded border border-slate-300 px-3 py-3 outline-none focus:border-sky-600";

const kunciPengukuran = {
  "Kualitas Udara": "pm25",
  "Kualitas Air": "phAir",
  "Kualitas Tanah": "phTanah",
};

export default function AiLaporan({ onGunakanDraft }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");

  const [deskripsiInput, setDeskripsiInput] = useState("");
  const [draft, setDraft] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);

  const [pesanError, setPesanError] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  async function masukAI() {
    if (!username.trim() || !password) {
      setPesanError("Username dan password harus diisi.");
      return;
    }

    setLoadingLogin(true);
    setPesanError("");
    setPesanSukses("");

    try {
      const hasilToken = await loginAI(username.trim(), password);

      setToken(hasilToken);
      setPassword("");
      setPesanSukses("Login berhasil. Kamu sekarang dapat menggunakan AI.");
    } catch (error) {
      setPesanError(error.message);
    } finally {
      setLoadingLogin(false);
    }
  }

  function keluarAI() {
    setToken("");
    setPassword("");
    setDraft(null);
    setPesanError("");
    setPesanSukses("Kamu berhasil logout dari layanan AI.");
  }

  async function buatDraft() {
    if (!token) {
      setPesanError("Silakan login terlebih dahulu.");
      return;
    }

    if (deskripsiInput.trim().length < 3) {
      setPesanError("Deskripsi minimal 3 karakter.");
      return;
    }

    setLoading(true);
    setPesanError("");
    setPesanSukses("");
    setDraft(null);

    try {
      const hasil = await parseLaporanAI(deskripsiInput.trim(), token);

      setDraft({
        kategori: hasil.kategori,
        tanggal: hasil.tanggal,
        deskripsi: hasil.deskripsi,
        pengukuran: hasil.pengukuran,
      });
    } catch (error) {
      setPesanError(error.message);

      if (error.message.toLowerCase().includes("token")) {
        setToken("");
      }
    } finally {
      setLoading(false);
    }
  }

  function ubahKategori(kategori) {
    setDraft((sebelumnya) => ({
      ...sebelumnya,
      kategori,
      pengukuran: {},
    }));
  }

  function ubahPengukuran(nilai) {
    const kunci = kunciPengukuran[draft.kategori];

    setDraft((sebelumnya) => ({
      ...sebelumnya,
      pengukuran: nilai === "" ? {} : { [kunci]: Number(nilai) },
    }));
  }

  function gunakanDraft() {
    const kunci = kunciPengukuran[draft.kategori];
    const nilai = draft.pengukuran[kunci];

    if (nilai === undefined || !Number.isFinite(nilai) || nilai < 0) {
      setPesanError(
        "Isi nilai pengukuran terlebih dahulu sebelum menggunakan draft.",
      );
      return;
    }

    onGunakanDraft(draft);
    setPesanError("");
    setPesanSukses(
      "Draft AI berhasil dimasukkan ke form laporan. Periksa kembali sebelum menyimpan.",
    );
  }

  const kunciAktif = draft ? kunciPengukuran[draft.kategori] : null;
  const nilaiAktif = draft?.pengukuran?.[kunciAktif] ?? "";

  return (
    <section className="mt-6 rounded border border-sky-200 bg-sky-50 p-5">
      <h3 className="text-xl font-bold text-blue-950">
        Asisten AI Laporan Lingkungan
      </h3>

      <p className="mt-2 text-sm text-slate-600">
        Login terlebih dahulu untuk menggunakan AI. Masukkan hasil pemantauan
        lingkungan agar AI membantu menyusun draft laporan.
      </p>

      {!token ? (
        <div className="mt-5 rounded border border-slate-200 bg-white p-4">
          <h4 className="font-bold text-blue-950">Login Layanan AI</h4>

          <label className="mt-3 block font-semibold">
            Username
            <input
              className={gayaInput}
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Masukkan username"
              autoComplete="username"
            />
          </label>

          <label className="mt-3 block font-semibold">
            Password
            <input
              className={gayaInput}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
            />
          </label>

          <button
            type="button"
            disabled={loadingLogin}
            onClick={masukAI}
            className="mt-4 rounded bg-blue-950 px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {loadingLogin ? "Sedang login..." : "Login AI"}
          </button>
        </div>
      ) : (
        <div className="mt-5 rounded border border-green-200 bg-white p-4">
          <p className="font-semibold text-green-800">
            Login berhasil. Layanan AI siap digunakan.
          </p>

          <button
            type="button"
            onClick={keluarAI}
            className="mt-3 rounded bg-red-700 px-4 py-2 font-semibold text-white"
          >
            Logout
          </button>
        </div>
      )}

      {token && (
        <div className="mt-5">
          <label className="block font-semibold">
            Deskripsi hasil pemantauan
            <textarea
              className={gayaInput}
              rows="4"
              maxLength={500}
              value={deskripsiInput}
              onChange={(event) => setDeskripsiInput(event.target.value)}
              placeholder="Contoh: Hasil pemantauan udara menunjukkan PM2.5 sebesar 12 mikrogram per meter kubik."
            />
          </label>

          <p className="mt-1 text-right text-xs text-slate-500">
            {deskripsiInput.length}/500 karakter
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={buatDraft}
            className="mt-3 rounded bg-blue-950 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Sedang membuat draft..." : "Buat Draft dengan AI"}
          </button>
        </div>
      )}

      {pesanError && (
        <p
          className="mt-4 rounded bg-red-100 p-3 text-sm text-red-800"
          role="alert"
        >
          {pesanError}
        </p>
      )}

      {pesanSukses && (
        <p
          className="mt-4 rounded bg-green-100 p-3 text-sm text-green-800"
          role="status"
        >
          {pesanSukses}
        </p>
      )}

      {draft && (
        <div className="mt-6 rounded border border-slate-200 bg-white p-5">
          <h4 className="text-lg font-bold text-blue-950">
            Periksa dan Edit Draft AI
          </h4>

          <label className="mt-4 block font-semibold">
            Kategori
            <select
              className={gayaInput}
              value={draft.kategori}
              onChange={(event) => ubahKategori(event.target.value)}
            >
              <option>Kualitas Udara</option>
              <option>Kualitas Air</option>
              <option>Kualitas Tanah</option>
            </select>
          </label>

          <label className="mt-4 block font-semibold">
            Tanggal
            <input
              className={gayaInput}
              type="date"
              value={draft.tanggal}
              onChange={(event) =>
                setDraft({ ...draft, tanggal: event.target.value })
              }
            />
          </label>

          <label className="mt-4 block font-semibold">
            Deskripsi laporan
            <textarea
              className={gayaInput}
              rows="3"
              value={draft.deskripsi}
              onChange={(event) =>
                setDraft({ ...draft, deskripsi: event.target.value })
              }
            />
          </label>

          <label className="mt-4 block font-semibold">
            {draft.kategori === "Kualitas Udara"
              ? "PM2.5 (µg/m³)"
              : draft.kategori === "Kualitas Air"
                ? "pH Air"
                : "pH Tanah"}
            <input
              className={gayaInput}
              type="number"
              min="0"
              max={draft.kategori === "Kualitas Udara" ? undefined : 14}
              step="any"
              value={nilaiAktif}
              onChange={(event) => ubahPengukuran(event.target.value)}
              placeholder="Masukkan nilai pengukuran"
            />
          </label>

          <button
            type="button"
            onClick={gunakanDraft}
            className="mt-5 rounded bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-800"
          >
            Gunakan Draft Ini
          </button>
        </div>
      )}
    </section>
  );
}
