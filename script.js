// Konfigurasi Password Admin (Otomatis diganti oleh Vercel saat build)
const ADMIN_PASSWORD = "REPLACE_WITH_ADMIN_PASSWORD";

// Ambil data member dari LocalStorage atau buat array kosong jika baru pertama kali
let members = JSON.parse(localStorage.getItem('stars_members')) || [];

/**
 * 1. Fungsi Login Admin
 */
function checkLogin() {
    const passInput = document.getElementById('adminPassword').value;

    if (passInput === ADMIN_PASSWORD) {
        sessionStorage.setItem('isAdminLoggedIn', 'true');
        applySecurity();
    } else {
        alert("Password Salah! Akses ditolak.");
    }
}

/**
 * 2. Fungsi Pengaman (Security Lockdown)
 */
function applySecurity() {
    const loginArea = document.getElementById('adminLoginArea');
    const mainContent = document.getElementById('mainContent');

    if (sessionStorage.getItem('isAdminLoggedIn') === 'true') {
        if (loginArea) loginArea.style.setProperty('display', 'none', 'important');
        if (mainContent) mainContent.style.display = 'block';
        renderTable();
    } else {
        if (loginArea) loginArea.style.display = 'flex';
        if (mainContent) mainContent.style.display = 'none';
    }
}

/**
 * 3. Fungsi Logout
 */
function logoutAdmin() {
    if (confirm('Apakah Anda ingin mengunci sistem kembali?')) {
        sessionStorage.removeItem('isAdminLoggedIn');
        location.reload();
    }
}

/**
 * 4. Fungsi Live Update Kartu
 */
function liveUpdate() {
    const namaInput = document.getElementById('inputNama');
    const displayNama = document.getElementById('cardNama');

    if (displayNama) {
        displayNama.innerText = namaInput.value || "MEMBER NAME";
    }
}

/**
 * 5. Fungsi Fitur Search ID / Nama
 */
function searchMember() {
    const keyword = document.getElementById('searchInput').value.toLowerCase();
    const rows = document.querySelectorAll('#memberTableBody tr');

    rows.forEach(row => {
        const memberID = row.cells[0].innerText.toLowerCase();
        const memberName = row.cells[1].innerText.toLowerCase();

        if (memberID.includes(keyword) || memberName.includes(keyword)) {
            row.style.display = "";
            row.style.animation = "fadeIn 0.3s ease";
        } else {
            row.style.display = "none";
        }
    });
}

/**
 * 6. Fungsi Render Tabel (Dengan Logika Expiry 365 Hari / 1 Tahun)
 */
function renderTable() {
    const tableBody = document.getElementById('memberTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = "";

    members.forEach((m, index) => {
        const now = new Date();
        const expDate = new Date(m.expiryDate);

        // Hitung selisih hari
        const diffTime = expDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let statusHtml = "";
        let expiryHtml = "";

        if (diffDays <= 0) {
            // Tampilan jika sudah kadaluarsa
            statusHtml = `<span class="text-red-500 font-black text-[10px] uppercase tracking-widest">EXPIRED</span>`;
            expiryHtml = `<span class="text-red-800 font-tech text-xs">Habis</span>`;
        } else {
            // Tampilan jika masih aktif
            statusHtml = `<span class="status-gold-text text-[10px] uppercase font-tech tracking-widest">${m.tier}</span>`;
            expiryHtml = `<span class="text-zinc-400 font-tech text-xs">${diffDays} Hari</span>`;
        }

        const row = `
            <tr class="border-t border-zinc-800/50 hover:bg-zinc-800/20 transition-all text-white">
                <td class="px-6 py-4 font-tech text-xs text-yellow-600">${m.id}</td>
                <td class="px-6 py-4 font-bold uppercase tracking-tight">${m.nama}</td>
                <td class="px-6 py-4 text-zinc-500 font-tech">${m.wa}</td>
                <td class="px-6 py-4 text-center">${statusHtml}</td>
                <td class="px-6 py-4 text-center">${expiryHtml}</td>
                <td class="px-6 py-4 text-right">
                    <button onclick="deleteMember(${index})" class="text-red-900 hover:text-red-500 font-black uppercase tracking-tighter text-[10px] transition-all">Delete</button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

/**
 * 7. Fungsi Register Member (Set Expiry 365 Hari / 1 Tahun)
 */
function generateFinal() {
    const nama = document.getElementById('inputNama').value.trim();
    const wa = document.getElementById('inputWA').value.trim();
    const tier = "STARS MEMBER";

    if (!nama || !wa) {
        alert("Nama dan WhatsApp harus diisi!");
        return;
    }

    // Set Masa Aktif: Hari ini + 365 Hari (1 Tahun)
    const now = new Date();
    const expiry = new Date();
    expiry.setDate(now.getDate() + 365);

    const randomID = Math.floor(1000 + Math.random() * 9000);
    const finalID = `STB-2026-${randomID}`;

    document.getElementById('cardID').innerText = finalID;

    const newMember = {
        id: finalID,
        nama,
        wa,
        tier,
        joinDate: now.toISOString(),
        expiryDate: expiry.toISOString()
    };

    members.push(newMember);
    localStorage.setItem('stars_members', JSON.stringify(members));

    // Generate QR Code
    const qrContainer = document.getElementById("qrcode");
    if (qrContainer) {
        qrContainer.innerHTML = "";
        new QRCode(qrContainer, {
            text: `STARS|${nama}|${finalID}`,
            width: 120,
            height: 120,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    renderTable();

    const card = document.getElementById('idCard');
    if (card) {
        card.style.transform = "scale(1.05)";
        setTimeout(() => card.style.transform = "scale(1)", 200);
    }

    alert(`Member ${nama} berhasil didaftarkan! Berlaku selama 1 Tahun hingga: ${expiry.toLocaleDateString('id-ID')}`);

    document.getElementById('inputNama').value = "";
    document.getElementById('inputWA').value = "";
    liveUpdate();
}

/**
 * 8. Fungsi Hapus Member
 */
function deleteMember(index) {
    if (confirm('Hapus member ini secara permanen?')) {
        members.splice(index, 1);
        localStorage.setItem('stars_members', JSON.stringify(members));
        renderTable();
    }
}

/**
 * 9. Fungsi Export ke Excel
 */
function exportExcel() {
    if (members.length === 0) {
        alert("Database kosong!");
        return;
    }
    const worksheet = XLSX.utils.json_to_sheet(members);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Members");
    XLSX.writeFile(workbook, "Database_Stars_Billiard_2026.xlsx");
}

/**
 * 10. Fungsi Kasir Otomatis - Hitung Potongan Meja (50%) & Makanan (20%)
 */
function hitungPotongan() {
    const hargaMeja = parseFloat(document.getElementById('inputHargaMeja').value) || 0;
    const hargaMakanan = parseFloat(document.getElementById('inputHargaMakanan').value) || 0;

    // Logika Potongan Harga (Meja diskon 50%, Makanan diskon 20%)
    const diskonMeja = hargaMeja * 0.50;
    const diskonMakanan = hargaMakanan * 0.20;

    const totalMejaBersih = hargaMeja - diskonMeja;
    const totalMakananBersih = hargaMakanan - diskonMakanan;
    const grandTotal = totalMejaBersih + totalMakananBersih;

    // Render hasil kalkulasi ke elemen teks UI (Gunakan format IDR Rupiah jika diperlukan)
    document.getElementById('outputPotonganMeja').innerText = "Rp " + diskonMeja.toLocaleString('id-ID');
    document.getElementById('outputPotonganMakanan').innerText = "Rp " + diskonMakanan.toLocaleString('id-ID');
    document.getElementById('outputGrandTotal').innerText = "Rp " + grandTotal.toLocaleString('id-ID');
}

/**
 * Inisialisasi Sistem
 */
window.onload = () => {
    applySecurity();
    liveUpdate();

    const qrContainer = document.getElementById("qrcode");
    if (qrContainer) {
        qrContainer.innerHTML = "";
        new QRCode(qrContainer, {
            text: "STARS-BILLIARD",
            width: 120,
            height: 120
        });
    }
};