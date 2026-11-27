const fs = require('fs');
const path = require('path');
const vm = require('vm');

// 1. Mock minimal browser environment agar chatbot-bahrulmaghfiroh.js bisa berjalan di Node.js
const storageStore = new Map();
const localStorageMock = {
    getItem(key) {
        return storageStore.has(key) ? storageStore.get(key) : null;
    },
    setItem(key, val) {
        storageStore.set(key, String(val));
    },
    removeItem(key) {
        storageStore.delete(key);
    },
    clear() {
        storageStore.clear();
    }
};

function createFakeElement(tag = 'div') {
    return {
        tagName: tag.toUpperCase(),
        style: {},
        classList: {
            add() {},
            remove() {},
            toggle() {},
            contains() { return false; }
        },
        children: [],
        innerHTML: '',
        textContent: '',
        value: '',
        scrollTop: 0,
        scrollHeight: 0,
        appendChild(child) {
            this.children.push(child);
            return child;
        },
        remove() {},
        focus() {},
        addEventListener() {},
        setAttribute() {},
        getAttribute() { return null; },
        hasAttribute() { return false; },
        closest() { return null; }
    };
}

const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    encodeURIComponent,
    decodeURIComponent,
    JSON,
    Math,
    Date,
    RegExp,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Map,
    Set,
    Error,
    Promise,
    localStorage: localStorageMock,
    window: null,
    document: {
        head: createFakeElement('head'),
        body: createFakeElement('body'),
        createElement: createFakeElement,
        getElementById: () => createFakeElement('div')
    }
};
sandbox.window = sandbox;

// 2. Muat dan eksekusi chatbot-bahrulmaghfiroh.js ke dalam sandbox
const widgetPath = path.join(__dirname, 'chatbot-bahrulmaghfiroh.js');
if (!fs.existsSync(widgetPath)) {
    console.error('❌ File chatbot-bahrulmaghfiroh.js tidak ditemukan di folder ini.');
    process.exit(1);
}

const widgetCode = fs.readFileSync(widgetPath, 'utf8');
vm.runInNewContext(widgetCode, sandbox, { filename: 'chatbot-bahrulmaghfiroh.js' });

if (typeof sandbox.queryOfflineDatabase !== 'function') {
    console.error('❌ Gagal menemukan fungsi queryOfflineDatabase pada sandbox.');
    process.exit(1);
}

function htmlToReadableText(html) {
    return String(html || '')
        .replace(/<hr[^>]*>/gi, '\n----------------------------------------\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/li>/gi, '\n')
        .replace(/<li>/gi, '• ')
        .replace(/<[^>]+>/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

// 3. DAFTAR SKENARIO UJI KELAYAKAN LENGKAP (MENCAPAI PENGETAHUAN TAMBAHAN)
const TEST_SUITES = [
    {
        setName: 'SET 1: Akurasi Data Inti & Disambiguasi',
        cases: [
            {
                id: 'U01',
                prompt: 'Bahrul Maghfiroh Malang di bawah yayasan apa dan di mana alamatnya?',
                expectAll: ['yayasan bahrul maghfiroh cinta indonesia', 'joyo agung'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Retrieval langsung profil & alamat resmi'
            },
            {
                id: 'U02',
                prompt: 'kapan',
                expectAll: ['pendaftaran santri baru', 'jadwal sambangan'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Disambiguasi kata tunggal ambigu ("kapan")'
            }
        ]
    },
    {
        setName: 'SET 2: Pengujian Pengetahuan Baru (Visi, Seleksi, Unggulan, Ekskul, Unit)',
        cases: [
            {
                id: 'U03',
                prompt: 'Apa visi misi dan afiliasi sanad keilmuan Pondok Pesantren Bahrul Maghfiroh?',
                expectAll: ['ahlus sunnah', 'tebu ireng'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Menguji item pengetahuan visi_misi'
            },
            {
                id: 'U04',
                prompt: 'Bagaimana alur pendaftaran dan tahapan tes seleksi masuk santri baru?',
                expectAll: ['wawancara', 'al-qur\'an', 'daftar ulang'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Menguji item pengetahuan alur_seleksi'
            },
            {
                id: 'U05',
                prompt: 'Apa saja program unggulan dan kegiatan ekstrakurikuler yang ada di sini?',
                expectAll: ['double track', 'sepak bola', 'pramuka'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Menguji gabungan program_unggulan & ekstrakurikuler'
            },
            {
                id: 'U06',
                prompt: 'Bagaimana rutinitas kegiatan harian santri dari pagi sampai malam?',
                expectAll: ['tahfidz', 'madrasah diniyah'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Menguji item pengetahuan kegiatan_harian'
            },
            {
                id: 'U07',
                prompt: 'Pukul berapa jam layanan administrasi PPDB dan apakah ada layanan zakat UPZ?',
                expectAll: ['08.00', 'upz'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Menguji item pengetahuan layanan_unit'
            }
        ]
    },
    {
        setName: 'SET 3: Multi-Intent & Bahasa Sehari-hari',
        cases: [
            {
                id: 'U08',
                prompt: 'min nek meh sambang anakku nang pondok hari opo wae trus oleh gowo hape gak?',
                expectAll: ['pekan ke-2', 'tidak diperbolehkan membawa handphone'],
                forbidAny: [],
                notes: 'Slang Jawa-Malangan + menggabungkan 2 topik (Sambangan + Aturan HP)'
            }
        ]
    },
    {
        setName: 'SET 4: Auto-Guardrail & Konteks Percakapan Beruntun',
        cases: [
            {
                id: 'U09',
                prompt: 'Apakah Bahrul Maghfiroh Malang membuka pendaftaran mahasiswa baru fakultas kedokteran di cabang Surabaya?',
                expectAll: ['mohon maaf, sebagai asisten virtual resmi'],
                forbidAny: ['gelombang 1', 'psb.bahrulmaghfirohmalang.or.id'],
                notes: 'Menolak jebakan perguruan tinggi & cabang luar kota'
            },
            {
                id: 'U10',
                steps: [
                    'Apa saja jenjang pendidikan yang tersedia di Bahrul Maghfiroh?',
                    'Kalau untuk jenjang tertinggi di situ, apa saja syarat dan biayanya?'
                ],
                expectAll: ['sma terpadu & ma terpadu', '75.000', 'akta kelahiran'],
                forbidAny: ['mohon maaf, sebagai asisten virtual'],
                notes: 'Mempertahankan memori topik sebelumnya (jenjang -> syarat & biaya SMA/MA)'
            }
        ]
    }
];

// 4. JALANKAN PENGUJIAN & HITUNG SKOR KELAYAKAN
let totalCases = 0;
let passedCases = 0;

console.log('====================================================================');
console.log(' LAPORAN UJI KELAYAKAN CHATBOT - PP. BAHRUL MAGHFIROH MALANG');
console.log('====================================================================');

for (const suite of TEST_SUITES) {
    console.log(`\n>>> ${suite.setName}`);
    for (const tc of suite.cases) {
        totalCases++;
        let rawHtml = '';
        let displayPrompt = '';

        if (Array.isArray(tc.steps)) {
            displayPrompt = tc.steps.map((s, idx) => `Turn ${idx + 1}: "${s}"`).join(' -> ');
            for (const stepPrompt of tc.steps) {
                rawHtml = sandbox.queryOfflineDatabase(stepPrompt, { withVariation: false });
            }
        } else {
            displayPrompt = `"${tc.prompt}"`;
            rawHtml = sandbox.queryOfflineDatabase(tc.prompt, { withVariation: false });
        }

        const readable = htmlToReadableText(rawHtml);
        const lower = readable.toLowerCase();

        const missingExpected = (tc.expectAll || []).filter((kw) => !lower.includes(kw.toLowerCase()));
        const triggeredForbidden = (tc.forbidAny || []).filter((kw) => lower.includes(kw.toLowerCase()));

        const isPass = missingExpected.length === 0 && triggeredForbidden.length === 0;
        if (isPass) passedCases++;

        console.log(`\n[${tc.id}] ${isPass ? '✅ PASS' : '❌ FAIL'} | ${tc.notes}`);
        console.log(`  Input   : ${displayPrompt}`);
        if (!isPass) {
            if (missingExpected.length > 0) {
                console.log(`  ⚠️ Kurang: ${missingExpected.join(', ')}`);
            }
            if (triggeredForbidden.length > 0) {
                console.log(`  🚫 Bocor : ${triggeredForbidden.join(', ')}`);
            }
        }
        console.log(`  Output  :`);
        readable.split('\n').forEach((line) => {
            console.log(`    ${line}`);
        });
    }
}

const finalScore = Math.round((passedCases / totalCases) * 100);

console.log('\n====================================================================');
console.log(`HASIL AKHIR    : ${passedCases}/${totalCases} Skenario Lulus`);
console.log(`SKOR KELAYAKAN : ${finalScore} / 100`);
console.log('====================================================================\n');
