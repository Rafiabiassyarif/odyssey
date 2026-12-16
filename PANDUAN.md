# Penjelajah Muda 3D

Enam model anime 3D berseragam sekolah Indonesia. Tiap berkas GLB memuat model, warna, rig 26–28 joint, dan 13 klip animasi. Warna tersimpan pada vertex dan semua aset termuat dalam masing-masing GLB.

| Jenjang | Laki-laki | Perempuan | Perempuan berhijab |
| --- | --- | --- | --- |
| SD | Bima | Laras | Alya |
| SMP | Raka | Kirana | Nisa |

## Import ke game

- **Godot 4** — Salin folder `model` ke proyek lalu gunakan adegan hasil impor GLB. Klip tersedia pada AnimationPlayer hasil impor.
- **Unity** — Gunakan pengimpor glTF seperti glTFast, lalu hubungkan klip yang diimpor ke Animator. Rig ini cocok untuk pemutaran klip bawaan dengan tipe Generic.
- **Blender 4.3 atau lebih baru** — Buka sumber yang dapat diedit di folder `blender`. Setiap sumber memuat mesh, Armature, dan 13 Action. Pilih Armature lalu buka Dope Sheet dalam mode Action Editor untuk mengganti klip. Dua joint tambahan pada model berrok menggerakkan panel kain saat kaki menekuk.

Mulai dengan klip `idle`. `walk`, `run`, `climb`, dan `talk` juga disiapkan untuk diputar berulang. Klip lainnya diputar sekali. Baca `manifest-game.json` untuk ID, durasi, dan status loop setiap animasi.

## Integrasi gerakan

Model memakai satu mesh skinned per karakter, skala meter, sumbu atas +Y, dan arah hadap +Z dalam koordinat glTF. Titik asal model berada di sekitar permukaan tanah. Pengimpor bisa mengonversi arah sumbu untuk engine yang dipakai.

Klip jalan dan lari diputar di tempat. Karakter game yang mengatur kecepatan, tabrakan, dan perpindahan dunia. Klip lompat menyertakan kenaikan visual pada pinggul. Sinkronkan dengan gerak vertikal dari engine agar pergeseran visual tidak dihitung dua kali. Ekspresi wajah memakai joint mata, alis, kelopak tertutup, dan mulut. Bentuk mata dan palet iris berbeda untuk setiap karakter.

| ID | Gerakan |
| --- | --- |
| idle | Siaga |
| walk | Jalan |
| run | Lari |
| jump | Lompat |
| interact | Interaksi |
| collect | Ambil benda |
| climb | Memanjat |
| celebrate | Selebrasi |
| hurt | Reaksi benturan |
| face_happy | Ekspresi senang |
| face_surprised | Ekspresi terkejut |
| face_sad | Ekspresi sedih |
| talk | Berbicara |

`pratinjau-wajah-anime-3d-revisi-kelopak.png` menampilkan detail wajah, dan `pratinjau-tubuh-anime-revisi-kelopak.png` menampilkan model utuh. Keduanya dirender dari klip siaga pada file GLB.

