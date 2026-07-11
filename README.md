# Web3 EHR: Decentralized Electronic Health Record System

[![Solidity](https://img.shields.io/badge/Solidity-e6e6e6?style=for-the-badge&logo=solidity&logoColor=black)](#)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](#)
[![IPFS](https://img.shields.io/badge/IPFS-65C2CB?style=for-the-badge&logo=ipfs&logoColor=white)](#)
[![MetaMask](https://img.shields.io/badge/MetaMask-F6851B?style=for-the-badge&logo=metamask&logoColor=white)](#)

> **Penerapan Sistem Interoperabilitas Rekam Medis Elektronik Lintas Instansi Kesehatan Berbasis Decentralized Access Control (DAC) dan Blockchain**

Repositori ini berisi *source code* untuk purwarupa (*Proof of Concept*) aplikasi terdesentralisasi (DApp) pengelolaan rekam medis elektronik. Sistem ini dibangun untuk mengatasi masalah *data silos* antar instansi kesehatan, melindungi privasi pasien dengan enkripsi AES, dan memberikan kedaulatan data mutlak (*Data Sovereignty*) kepada pasien menggunakan arsitektur Web3.

## 🚀 Fitur Utama

*   **Passwordless Authentication:** *Login* menggunakan alamat *wallet* (MetaMask) tanpa perlu menyimpan kredensial di *server* terpusat (Zero-Identity).
*   **Role-Based Access Control (RBAC):** Pemisahan antarmuka secara dinamis untuk peran **Dokter** dan **Pasien**.
*   **Client-Side Encryption:** Rekam medis dienkripsi menggunakan algoritma **AES-256** secara lokal di *browser* sebelum ditransmisikan.
*   **Hybrid Architecture (IPFS + Blockchain):** *Ciphertext* rekam medis disimpan secara *off-chain* di **IPFS (Pinata)** untuk skalabilitas tingkat tinggi, sementara *Content Identifier* (CID) dan logika otorisasi disimpan secara *on-chain* di **Sepolia Testnet** untuk meminimalkan *Gas Fee*.
*   **Decentralized Access Control (DAC):** Pasien memiliki otoritas penuh untuk memberikan (*Grant*) atau mencabut (*Revoke*) izin akses dokter terhadap data medisnya.
*   **Anti-Tracking (Randomized ID):** Penggunaan ID acak untuk mencegah pelacakan pola riwayat medis pasien oleh pihak luar.

## 🏗️ Arsitektur Sistem

1.  **Frontend:** React.js, Web3.js / Ethers.js
2.  **Smart Contract:** Solidity (v0.8.x)
3.  **Off-chain Storage:** IPFS via Pinata API
4.  **Blockchain Network:** Ethereum Sepolia Testnet
5.  **Wallet Provider:** MetaMask

## ⚙️ Persyaratan Sistem (Prerequisites)

Sebelum menjalankan aplikasi ini secara lokal, pastikan perangkat Anda telah terinstal:
*   [Node.js](https://nodejs.org/) (v16.x atau lebih baru)
*   [MetaMask Extension](https://metamask.io/) terinstal di *browser* Anda.
*   Akun [Pinata](https://www.pinata.cloud/) untuk mendapatkan *API Key* IPFS.
*   ETH Sepolia (Faucet) untuk biaya simulasi transaksi.

## ```markdown
## 🛠️ Instalasi dan Konfigurasi

**1. Kloning Repositori**
```bash
git clone [https://github.com/](https://github.com/)[USERNAME_ANDA]/[NAMA_REPO_ANDA].git
cd [NAMA_REPO_ANDA]

```

**2. Instalasi Dependensi**

```bash
npm install

```

**3. Konfigurasi Environment Variables**
Buat file `.env` di *root directory* dan masukkan konfigurasi berikut:

```env
REACT_APP_PINATA_API_KEY=masukkan_pinata_api_key_anda
REACT_APP_PINATA_SECRET_API_KEY=masukkan_pinata_secret_key_anda
REACT_APP_CONTRACT_ADDRESS=masukkan_alamat_smart_contract_sepolia
REACT_APP_AES_SECRET_KEY=masukkan_kunci_rahasia_enkripsi_aes_anda

```

**4. Menjalankan Aplikasi Lokal**

```bash
npm start

```

Aplikasi akan berjalan di `http://localhost:3000`.

## 📜 Smart Contract Deployment (Opsional)

Jika Anda ingin men-*deploy* ulang *Smart Contract* ke jaringan Anda sendiri:

1. Buka [Remix IDE](https://www.google.com/search?q=https://remix.ethereum.org/).
2. Buat *file* baru dan salin kode dari `contracts/EHR_DAC.sol`.
3. Lakukan *compile* dan *deploy* menggunakan *environment* **Injected Provider - MetaMask**.
4. Salin *Contract Address* dan ABI yang dihasilkan, lalu perbarui *file* konfigurasi di *frontend* React.

## 📖 Alur Penggunaan (User Flow)

**Skenario Dokter (Penciptaan Data):**

1. *Login* menggunakan MetaMask dengan alamat yang telah terdaftar sebagai Dokter.
2. Masukkan alamat dompet Pasien dan teks diagnosis.
3. Klik "Simpan". Sistem akan menghasilkan ID rekam medis secara acak (*randomized ID*), tidak menggunakan format urutan sekuensial yang mudah ditebak (seperti 1, 2, 3, dan seterusnya) untuk mencegah pelacakan. Data kemudian dienkripsi (AES), diunggah ke IPFS, dan CID dicatat ke *blockchain*.

**Skenario Pasien (Manajemen Akses):**

1. *Login* menggunakan MetaMask dengan alamat Pasien.
2. Masuk ke *Dashboard* Privasi.
3. Masukkan alamat dompet Dokter lain (RS Berbeda) yang ingin diberi izin.
4. Klik "Beri Izin Akses" (Memicu transaksi *blockchain*). Dokter tersebut kini dapat mendekripsi dan membaca rekam medis Anda.

## 📝 Batasan Penelitian (Disclaimer)

Proyek ini merupakan **Purwarupa (Proof of Concept)** yang dikembangkan untuk keperluan penelitian akademis/Tugas Akhir. Terdapat beberapa batasan dalam pengembangan ini:

1. Implementasi saat ini menggunakan jaringan pengujian (*Testnet*) dan belum melewati proses audit keamanan *Smart Contract* secara formal untuk skala produksi (*Mainnet*).
2. Sistem dibangun dalam kerangka waktu yang singkat sehingga difokuskan secara eksklusif untuk membuktikan kedaulatan data pasien (*Self-Sovereign Identity*) secara konseptual.
3. Pustaka antarmuka dan *smart contract* masih menggunakan arsitektur fundamental yang membutuhkan optimasi lanjutan untuk mencegah potensi kerentanan logika dan menangani transaksi berskala besar.

```

```
