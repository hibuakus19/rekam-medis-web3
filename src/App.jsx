import { useState } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import contractABI from './contractABI.json';

export default function App() {
  // === TEMPATKAN KUNCI & ALAMAT ANDA DI SINI ===
  const contractAddress = "0xdb20dE35ff34BbdCEf422b26eAeFB61Ae12A524B"
  const pinataApiKey = "085af94eca51f7c0353c";
  const pinataSecretApiKey = "cecdaaba1fea236c06bb983fdc3de9ee6161e5f55ba4de912e064fa1e7779c2a";
  const secretKeyAES = "HanyaAkuKamudanTuhanyangTahuKalo10+6=17";
  // =============================================

  const [walletAddress, setWalletAddress] = useState("");
  const [isUserDoctor, setIsUserDoctor] = useState(false);
  const [loading, setLoading] = useState(false);

  // State untuk CREATE (Input Data Dokter)
  const [patientAddress, setPatientAddress] = useState("");
  const [diagnosis, setDiagnosis] = useState("");

  // State untuk READ (Baca Data - Dokter & Pasien)
  const [searchId, setSearchId] = useState("");
  const [decryptedResult, setDecryptedResult] = useState("");
  const [fetchLoading, setFetchLoading] = useState(false);

  // State untuk GRANT ACCESS (Pasien memberi izin)
  const [doctorToAuthorize, setDoctorToAuthorize] = useState("");
  const [grantLoading, setGrantLoading] = useState(false);

  // 1. Fungsi Login MetaMask & Cek Role
  async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const userAddress = accounts[0];
        setWalletAddress(userAddress);

        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = new ethers.Contract(contractAddress, contractABI, provider);
        
        const checkRole = await contract.isDoctor(userAddress);
        setIsUserDoctor(checkRole); 
      } catch (error) {
        console.error("Gagal terhubung:", error);
      }
    } else {
      alert("Instal MetaMask terlebih dahulu!");
    }
  }

  // 2. Fungsi Membuat ID Acak
  const generateRandomID = () => {
    return 'RKM-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  };

  // 3. Fungsi Simpan Data (CREATE)
  async function handleSimpanData(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const ciphertext = CryptoJS.AES.encrypt(diagnosis, secretKeyAES).toString();
      
      const jsonData = JSON.stringify({
        pinataContent: { dataMedis: ciphertext },
        pinataMetadata: { name: "RekamMedis.json" }
      });

      const pinataResponse = await axios.post("https://api.pinata.cloud/pinning/pinJSONToIPFS", jsonData, {
        headers: {
          'Content-Type': 'application/json',
          'pinata_api_key': pinataApiKey,
          'pinata_secret_api_key': pinataSecretApiKey
        }
      });
      
      const ipfsCID = pinataResponse.data.IpfsHash;
      const randomID = generateRandomID();
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, contractABI, signer);

      const tx = await contract.addRecord(randomID, ipfsCID, patientAddress);
      await tx.wait(); 
      
      alert(`Sukses! Data tersimpan.\nID Rekam Medis: ${randomID}\nBagikan ID ini kepada Pasien!`);
      setDiagnosis("");
      setPatientAddress("");

    } catch (error) {
      console.error("Terjadi kesalahan:", error);
      alert("Gagal memproses transaksi.");
    } finally {
      setLoading(false);
    }
  }

  // 4. Fungsi Ambil & Dekripsi Data (READ)
  async function handleBacaData(e) {
    e.preventDefault();
    setFetchLoading(true);
    setDecryptedResult("");

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner(); 
      const contract = new ethers.Contract(contractAddress, contractABI, signer);

      console.log("Meminta akses ke Smart Contract...");
      const ipfsCID = await contract.getRecord(searchId);
      console.log("Akses Diberikan! CID:", ipfsCID);

      console.log("Mengunduh data dari IPFS...");
      const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${ipfsCID}`;
      const response = await axios.get(ipfsUrl);
      
      const encryptedData = response.data.dataMedis;

      const bytes = CryptoJS.AES.decrypt(encryptedData, secretKeyAES);
      const originalText = bytes.toString(CryptoJS.enc.Utf8);

      if (!originalText) {
        throw new Error("Gagal mendekripsi. Kunci AES mungkin salah.");
      }

      setDecryptedResult(originalText);

    } catch (error) {
      console.error("Error:", error);
      alert("Gagal membaca data! Akses Ditolak oleh Smart Contract atau ID salah.");
    } finally {
      setFetchLoading(false);
    }
  }

  // 5. Fungsi Memberikan Izin Akses (GRANT ACCESS)
  async function handleGrantAccess(e) {
    e.preventDefault();
    setGrantLoading(true);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, contractABI, signer);

      console.log("Menunggu persetujuan MetaMask untuk memberikan izin...");
      // Memanggil fungsi grantAccess di Solidity dengan status true
      const tx = await contract.grantAccess(doctorToAuthorize, true);
      
      console.log("Memproses perubahan izin di blockchain...");
      await tx.wait();

      alert(`Sukses! Alamat Dokter ${doctorToAuthorize} sekarang resmi memiliki izin untuk membaca rekam medis Anda.`);
      setDoctorToAuthorize("");
    } catch (error) {
      console.error("Gagal memproses izin:", error);
      alert("Gagal memberikan izin akses. Pastikan transaksi disetujui.");
    } finally {
      setGrantLoading(false);
    }
  }

  return (
    <div style={{ padding: "30px", fontFamily: "sans-serif" }}>
      <h1>Sistem Rekam Medis Web3</h1>
      
      {!walletAddress ? (
        <button onClick={connectWallet} style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer" }}>🦊 Connect Wallet (Login)</button>
      ) : (
        <div>
          <p>Login sebagai: <b>{walletAddress}</b></p>
          <p>Status: <b>{isUserDoctor ? "👨‍⚕️ Dokter" : "🧍 Pasien"}</b></p>
          <hr />
          
          <div style={{ display: "flex", gap: "50px", flexWrap: "wrap" }}>
            
            {/* BAGIAN KIRI: Form Input atau Form Pemberian Izin */}
            <div style={{ flex: 1, minWidth: "300px", borderRight: "1px solid #ccc", paddingRight: "20px" }}>
              {isUserDoctor ? (
                // ================= INTERFAS DOKTER =================
                <div>
                  <h3>Tambah Rekam Medis</h3>
                  <form onSubmit={handleSimpanData} style={{ display: "flex", flexDirection: "column" }}>
                    <label>Alamat Wallet Pasien:</label>
                    <input type="text" value={patientAddress} onChange={(e) => setPatientAddress(e.target.value)} required style={{ marginBottom: "15px", padding: "8px" }} />
                    
                    <label>Diagnosis & Tindakan Medis:</label>
                    <textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required rows="4" style={{ marginBottom: "15px", padding: "8px" }} />
                    
                    <button type="submit" disabled={loading} style={{ padding: "10px", backgroundColor: "#28a745", color: "white", border: "none", cursor: "pointer" }}>
                      {loading ? "Memproses Data..." : "🔒 Enkripsi & Simpan"}
                    </button>
                  </form>
                </div>
              ) : (
                // ================= INTERFAS PASIEN =================
                <div>
                  <h3>Dashboard Kontrol Privasi Pasien</h3>
                  <p>Anda memegang kendali penuh. Berikan izin kepada dokter baru agar mereka dapat melihat riwayat medis Anda.</p>
                  
                  <form onSubmit={handleGrantAccess} style={{ display: "flex", flexDirection: "column", marginTop: "20px", padding: "15px", backgroundColor: "#f8f9fa", border: "1px solid #ddd", borderRadius: "5px" }}>
                    <h4>Beri Izin Akses Dokter</h4>
                    <label>Alamat Wallet Dokter Baru:</label>
                    <input 
                      type="text" 
                      value={doctorToAuthorize} 
                      onChange={(e) => setDoctorToAuthorize(e.target.value)} 
                      placeholder="0x..." 
                      required 
                      style={{ marginBottom: "15px", padding: "8px" }}
                    />
                    <button type="submit" disabled={grantLoading} style={{ padding: "10px", backgroundColor: "#6c757d", color: "white", border: "none", cursor: "pointer" }}>
                      {grantLoading ? "Memproses Izin..." : "🤝 Berikan Izin Akses"}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* BAGIAN KANAN: Form Baca Data (Bisa diakses Dokter & Pasien) */}
            <div style={{ flex: 1, minWidth: "300px" }}>
              <h3>Buka Rekam Medis</h3>
              <form onSubmit={handleBacaData} style={{ display: "flex", flexDirection: "column" }}>
                <label>Masukkan ID Rekam Medis:</label>
                <input type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)} placeholder="Contex: RKM-X8F9..." required style={{ marginBottom: "15px", padding: "8px" }} />
                <button type="submit" disabled={fetchLoading} style={{ padding: "10px", backgroundColor: "#17a2b8", color: "white", border: "none", cursor: "pointer" }}>
                  {fetchLoading ? "Mencari & Mendekripsi..." : "🔍 Cari & Baca Data"}
                </button>
              </form>

              {/* Tempat Menampilkan Hasil Dekripsi */}
              {decryptedResult && (
                <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#e2f0d9", border: "1px solid #385723", borderRadius: "5px" }}>
                  <h4 style={{ margin: "0 0 10px 0", color: "#385723" }}>📄 Hasil Dekripsi Data Medis:</h4>
                  <p style={{ margin: 0, color: "#333", lineHeight: "1.5" }}>{decryptedResult}</p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}