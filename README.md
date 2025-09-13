# Frontend Platform Donasi Global (Next.js)

![Next.js](https://img.shields.io/badge/Next.js-14%2B-black.svg)
![React](https://img.shields.io/badge/React-18%2B-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2B-blue.svg)

Frontend untuk platform donasi global, dibangun dengan Next.js (App Router), TypeScript, dan Tailwind CSS.

---

## 🥞 Tumpukan Teknologi

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Bahasa:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Komponen UI:** [shadcn/ui](https://ui.shadcn.com/)
- **Pengambilan Data:** [Axios](https://axios-http.com/)
- **State Management:** [Zustand](https://zustand-demo.pmnd.rs/)

---

## 🚀 Panduan Memulai

### Prasyarat

- Node.js (versi 18+)
- npm / yarn / pnpm

### Instalasi & Konfigurasi

1.  **Clone repository ini:**

    ```bash
    git clone [URL_REPO_ANDA]
    cd platform-donasi-frontend
    ```

2.  **Install dependensi:**

    ```bash
    npm install
    ```

3.  **Buat file konfigurasi `.env.local`:**
    Salin `.env.local.example` menjadi `.env.local` dan isi nilainya.

    ```bash
    cp .env.local.example .env.local
    ```

4.  **Jalankan Server Development:**
    ```bash
    npm run dev
    ```
    Aplikasi akan berjalan di [http://localhost:3000](http://localhost:3000).

---

## ⚙️ Variabel Environment

| Variabel                   | Deskripsi                     | Contoh                     |
| -------------------------- | ----------------------------- | -------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | URL base dari API backend Go. | `http://localhost:8080/v1` |

---

## 📂 Struktur Folder

- `src/app`: Halaman dan rute.
- `src/components`: Komponen UI React.
- `src/lib`: Fungsi helper dan klien API.
- `src/hooks`: Custom React Hooks.
- `src/stores`: Global state management (Zustand).
