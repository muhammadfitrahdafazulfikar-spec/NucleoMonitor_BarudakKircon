export async function loginAI(username, password) {
  let response;

  try {
    response = await fetch("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });
  } catch {
    throw new Error(
      "Backend autentikasi tidak dapat dihubungi. Pastikan NestJS sedang berjalan.",
    );
  }

  const hasil = await response.json();

  if (!response.ok) {
    throw new Error(
      hasil.message || "Login gagal. Periksa username dan password.",
    );
  }

  return hasil.access_token;
}
