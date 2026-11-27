<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

/**
 * Controller untuk Menghubungkan Chatbot ke Database MySQL Laravel
 *
 * Cara Penggunaan:
 * 1. Simpan di: app/Http/Controllers/ChatbotController.php
 * 2. Tambahkan route di routes/api.php:
 *    Route::get('/chatbot/faq', [ChatbotController::class, 'getKnowledge']);
 */
class ChatbotController extends Controller
{
    /**
     * Mengambil daftar pengetahuan / FAQ dari database atau konfigurasi Laravel
     */
    public function getKnowledge(): JsonResponse
    {
        // Jika sudah menggunakan tabel MySQL (misalnya model Faq / ChatbotKnowledge),
        // data aktif dapat diambil dari database dan disesuaikan formatnya.

        $contactWa = config('services.pesantren.wa', '08113648800');
        $psbStatus = config('services.pesantren.psb_status', 'SEDANG DIBUKA');

        $knowledgeData = [
            [
                'id'       => 'profil',
                'keywords' => ['profil', 'apa itu pondok', 'bahrul maghfiroh', 'sejarah', 'yayasan', 'pendiri', 'gus luqman', 'bisri'],
                'answer'   => "Pondok Pesantren Bahrul Maghfiroh Malang berada di bawah naungan Yayasan Bahrul Maghfiroh Cinta Indonesia (BMCI), Jl. Joyo Agung No. 02, Tlogomas, Kota Malang. Didirikan tahun 1995 oleh Prof. Dr. Ir. Mohammad Bisri, MS. dan dikembangkan oleh almaghfurlah KH. Luqmanul Karim (Gus Luqman) dengan memadukan salaf (kitab kuning), Tahfidzul Qur'an 30 Juz, kurikulum formal, dan santripreneur."
            ],
            [
                'id'       => 'pendaftaran',
                'keywords' => ['pendaftaran', 'psb', 'daftar', 'kapan buka', 'jadwal', 'gelombang', 'link', 'online'],
                'answer'   => "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 saat ini {$psbStatus} melalui portal resmi psb.bahrulmaghfirohmalang.or.id (Gelombang 1: Oktober s/d Desember 2026; Gelombang 2: Januari s/d Maret 2027, selama kuota asrama tersedia)."
            ],
            [
                'id'       => 'sistem_belajar',
                'keywords' => ['fullday', 'boarding', 'mondok', 'asrama', 'pulang', 'menginap', 'sistem belajar'],
                'answer'   => "Tersedia 2 pilihan sistem belajar: 1) Fullday School (kegiatan sekolah pagi hingga sore lalu pulang ke rumah, tanpa tinggal di asrama) dan 2) Boarding School / Mondok (santri mukim menetap 24 jam di asrama putra/putri dengan pendalaman tahfidz dan kitab kuning)."
            ],
            [
                'id'       => 'jenjang',
                'keywords' => ['jenjang', 'sekolah', 'pendidikan', 'smp', 'sma', 'mts', 'ma', 'tk', 'sd', 'paud'],
                'answer'   => "Jenjang yang tersedia meliputi PAUD, TK Islam Terpadu, SD Islam Terpadu, SMP Terpadu, MTs Terpadu, SMA Terpadu & MA Terpadu (IPA, IPS, Keagamaan — jenjang formal tertinggi di lingkungan pesantren), serta Madrasah Diniyah Salafiyah & Tahfidzul Qur'an 30 Juz."
            ],
            [
                'id'       => 'biaya',
                'keywords' => ['biaya', 'spp', 'uang pangkal', 'syahriah', 'formulir', 'bayar', 'berapa'],
                'answer'   => "Biaya formulir pendaftaran berkisar Rp 75.000 s/d Rp 150.000 sesuai jenjang. Uang pangkal meliputi paket seragam resmi, fasilitas asrama, dan kitab; sedangkan SPP bulanan mencakup sekolah, asrama, makan 3x sehari, dan poskestren. Konfirmasi nominal gelombang aktif dapat dilakukan ke panitia PSB."
            ],
            [
                'id'       => 'sambangan',
                'keywords' => ['sambangan', 'sambang', 'nyambang', 'jenguk', 'besuk', 'kunjungan wali', 'nengok', 'minggu'],
                'answer'   => "Jadwal sambangan wali santri dilaksanakan setiap hari Minggu pada pekan ke-2 dan pekan ke-4 setiap bulan, pukul 08.00 s/d 16.00 WIB, di Gazebo taman dan Aula Utama."
            ],
            [
                'id'       => 'hp',
                'keywords' => ['hp', 'gadget', 'handphone', 'hape', 'aturan', 'tata tertib', 'boleh bawa hp'],
                'answer'   => "Santri asrama dilarang membawa HP pribadi demi menjaga kekhusyukan ibadah dan belajar. Komunikasi dengan orang tua difasilitasi melalui telepon kantor asrama atau ustadz pendamping."
            ]
        ];

        return response()->json([
            'status'     => 'success',
            'psb_status' => $psbStatus,
            'contact_wa' => $contactWa,
            'data'       => $knowledgeData
        ]);
    }
}