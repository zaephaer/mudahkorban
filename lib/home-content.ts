// Ported verbatim from mudah-korban-ai-studio/src/data.ts (AI Studio prototype)
// so the homepage sections match the prototype's content exactly.

export type FaqCategoryId = 'semua' | 'umum' | 'tempahan' | 'ternakan' | 'pelaksanaan' | 'agihan' | 'sijil';

export interface FaqItem {
  id: string;
  category: 'umum' | 'tempahan' | 'ternakan' | 'pelaksanaan' | 'agihan' | 'sijil';
  categoryLabel: string;
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: FaqCategoryId;
  label: string;
  sublabel: string;
  icon: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  { id: 'semua', label: 'Semua Soalan', sublabel: '21 Soalan Keseluruhan', icon: 'apps' },
  { id: 'umum', label: 'Umum', sublabel: 'Maklumat Asas Korban', icon: 'info' },
  { id: 'tempahan', label: 'Tempahan & Invois', sublabel: 'Pendaftaran & IFCA', icon: 'receipt_long' },
  { id: 'ternakan', label: 'Ternakan & Kualiti', sublabel: 'Baka, Pemakanan & DVS', icon: 'pets' },
  { id: 'pelaksanaan', label: 'Pelaksanaan Korban', sublabel: 'Sembelihan Syarak', icon: 'history_edu' },
  { id: 'agihan', label: 'Agihan Daging', sublabel: 'Asnaf MAIJ & Pilihan', icon: 'volunteer_activism' },
  { id: 'sijil', label: 'E-Sijil & Lain-Lain', sublabel: 'Sijil, Laporan & Bantuan', icon: 'workspace_premium' },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'umum',
    categoryLabel: 'Umum',
    question: 'Apakah itu Program Korban PIJ Manufacturing?',
    answer:
      'Program Korban PIJ Manufacturing ialah inisiatif ibadah korban dan aqiqah bersepadu di bawah PIJ Manufacturing Sdn. Bhd. (anak syarikat PIJ Holdings Sdn. Bhd.). Kami menguruskan rantaian menyeluruh bermula daripada pembiakan lembu di ladang sendiri di Kulai-Senai, penjagaan kesihatan DVS, penyembelihan patuh syariah, pemprosesan higienik, hingga pengagihan daging secara telus dan bersistematik.',
  },
  {
    id: 'faq-2',
    category: 'umum',
    categoryLabel: 'Umum',
    question: 'Apakah perbezaan antara Korban Barakah dan Korban Prihatin?',
    answer:
      'Korban Barakah dibuka kepada individu awam dan syarikat korporat dengan pilihan gred lembu (Super A, A, dan B) serta agihan daging fleksibel (boleh ambil 1/3 bahagian sendiri atau serahkan untuk asnaf). Korban Prihatin pula merupakan inisiatif berkongsi rezeki dengan bayaran ansuran serendah RM60/bulan (selama 10 bulan) di mana 100% daging korban disalurkan kepada golongan asnaf, fakir miskin dan rumah kebajikan.',
  },
  {
    id: 'faq-3',
    category: 'umum',
    categoryLabel: 'Umum',
    question: 'Siapa yang boleh menyertai program korban ini?',
    answer:
      'Program ini terbuka kepada seluruh umat Islam di Malaysia — termasuk individu, sekeluarga, kariah masjid, surau, badan korporat swasta, serta agensi kerajaan yang berhasrat melaksanakan ibadah korban dengan mudah, telus dan patuh Syariah.',
  },
  {
    id: 'faq-4',
    category: 'tempahan',
    categoryLabel: 'Tempahan & Invois',
    question: 'Bagaimana cara untuk membuat tempahan?',
    answer:
      'Tempahan sangat mudah dan pantas melalui portal ini: (1) Pilih program dan bahagian lembu bertag RFID individu, (2) Masukkan maklumat penama peserta korban dan sempurnakan lafaz akad wakalah Syariah, (3) Pilih kaedah pembayaran sama ada Skim Ansuran Fleksibel atau Bayaran Penuh (FPX/Kad/DuitNow), dan (4) Terima invois kewangan rasmi serta nombor rujukan tempahan serta-merta.',
  },
  {
    id: 'faq-5',
    category: 'tempahan',
    categoryLabel: 'Tempahan & Invois',
    question: 'Bilakah invois rasmi akan dikeluarkan?',
    answer:
      'Invois rasmi sistem kewangan bersepadu IFCA (Integrated Financial & Corporate Application) dijana secara automatik sejurus selepas pendaftaran tempahan selesai. Peserta boleh melihat nombor invois rasmi dan memuat turun salinan PDF rasmi pada bila-bila masa melalui portal dan e-mel.',
  },
  {
    id: 'faq-6',
    category: 'tempahan',
    categoryLabel: 'Tempahan & Invois',
    question: 'Bolehkah saya membuat pembayaran secara ansuran?',
    answer:
      'Ya, kami menyediakan Skim Ansuran Fleksibel secara bulanan. Tempoh ansuran dikira secara berundur (count-back) dari bulan pendaftaran anda sehingga tarikh akhir sebelum Hari Raya Aidiladha (17 Mei 2027) tanpa sebarang faedah tambahan atau caj tersembunyi (0% caj faedah).',
  },
  {
    id: 'faq-7',
    category: 'tempahan',
    categoryLabel: 'Tempahan & Invois',
    question: 'Apakah kaedah pembayaran yang disediakan?',
    answer:
      'Kami menyediakan pelbagai saluran transaksi dalam talian yang dilindungi penyulitan SSL 256-bit termasuk FPX (semua perbankan internet Malaysia), BayarCash, Kad Debit/Kredit (Visa/Mastercard), DuitNow QR, serta pindahan manual bank dengan fungsi muat naik slip resit rasmi.',
  },
  {
    id: 'faq-8',
    category: 'ternakan',
    categoryLabel: 'Ternakan',
    question: 'Dari mana ternakan korban PIJ diperoleh?',
    answer:
      'Semua ternakan dibiak dan digemukkan sendiri di kompleks ladang ruminan PIJ Manufacturing seluas 50 ekar di Mukim Senai-Kulai, Johor. Ternakan diberi diet seimbang berasaskan rumput Napier segar tanaman sendiri dan makanan konsentrat bernutrisi tinggi.',
  },
  {
    id: 'faq-9',
    category: 'ternakan',
    categoryLabel: 'Ternakan',
    question: 'Bagaimana PIJ memastikan ternakan sihat dan berkualiti?',
    answer:
      'Setiap ternakan dipantau secara berkala oleh pegawai veterinar DVS Negeri Johor, memiliki rekod tag telinga RFID, disuntik vaksinasi FMD (Penyakit Kuku & Mulut), dipastikan cukup umur syarak (musinnah / gigi bersalin), dan bebas daripada sebarang kecacatan fizikal mengikut piawaian ketat hukum Syarak.',
  },
  {
    id: 'faq-10',
    category: 'ternakan',
    categoryLabel: 'Ternakan',
    question: 'Apakah gred dan anggaran berat ternakan yang ditawarkan?',
    answer:
      'Kami menawarkan 3 gred lembu: (1) Gred Super A (Limousin / Charolais Cross) anggaran berat 480kg - 520kg (RM1,800/bahagian), (2) Gred A (Brahman Cross) anggaran berat 380kg - 410kg (RM1,400/bahagian), dan (3) Gred B (Tempatan KK) anggaran berat 220kg - 260kg (RM850 - RM1,000/bahagian).',
  },
  {
    id: 'faq-11',
    category: 'pelaksanaan',
    categoryLabel: 'Pelaksanaan Korban',
    question: 'Bilakah tarikh pelaksanaan ibadah sembelihan korban dilakukan?',
    answer:
      'Penyembelihan dilakukan bermula selepas solat Sunat Hari Raya Aidiladha (10 Zulhijjah 1448H) sehingga hari-hari Tasyrik (11, 12, dan sebelum matahari terbenam pada 13 Zulhijjah 1448H), iaitu sekitar 17 hingga 20 Mei 2027.',
  },
  {
    id: 'faq-12',
    category: 'pelaksanaan',
    categoryLabel: 'Pelaksanaan Korban',
    question: 'Di manakah korban akan dilaksanakan?',
    answer:
      'Penyembelihan dijalankan di Rumah Sembelihan Berpusat PIJ Manufacturing di Kompleks Ladang Senai-Kulai yang dilesenkan oleh Jabatan Perkhidmatan Veterinar (DVS) dan menepati piawaian kebersihan serta kawalan mutu veterinar.',
  },
  {
    id: 'faq-13',
    category: 'pelaksanaan',
    categoryLabel: 'Pelaksanaan Korban',
    question: 'Bagaimana PIJ memastikan proses korban mematuhi syarak?',
    answer:
      "Sembelihan dikendalikan oleh jurusembelih bertauliah MAINJ/JAKIM dengan lafaz Bismillah, takbir dan niat bagi setiap nama peserta berlandaskan akad wakalah syariah yang sah, memastikan putus sempurna urat halqum (salur pernafasan) dan mari' (salur makanan).",
  },
  {
    id: 'faq-14',
    category: 'agihan',
    categoryLabel: 'Agihan Daging',
    question: 'Kepada siapa daging korban diagihkan?',
    answer:
      'Daging korban diagihkan kepada golongan asnaf fakir miskin berdaftar di bawah Majlis Agama Islam Negeri Johor (MAIJ), rumah anak yatim, pusat jagaan warga emas, maahad tahfiz, serta komuniti kariah setempat yang memerlukan di sekitar negeri Johor.',
  },
  {
    id: 'faq-15',
    category: 'agihan',
    categoryLabel: 'Agihan Daging',
    question: 'Adakah saya boleh memilih agihan daging khusus?',
    answer:
      'Ya, bagi pakej Korban Barakah, anda mempunyai hak memilih sama ada: (1) Mengambil 1/3 bahagian daging sendiri (ambil segar di ladang atau dihantar menggunakan kenderaan sejuk beku DVS), (2) Mengagihkan kepada sanak saudara/jiran, atau (3) Menyerahkan 100% daging kepada asnaf MAIJ.',
  },
  {
    id: 'faq-16',
    category: 'agihan',
    categoryLabel: 'Agihan Daging',
    question: 'Bagaimana pengurusan daging selepas penyembelihan?',
    answer:
      'Daging dilapah di bilik kawalan suhu higienik, ditimbang dan dipotong rapi mengikut bahagian, dibungkus secara kemas menggunakan pek vakum khas gred makanan, dan dikekalkan dalam rantaian sejuk beku (chilled/frozen) bagi menjamin kesegaran dan kualiti daging maksimum.',
  },
  {
    id: 'faq-17',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Adakah saya akan menerima e-sijil korban?',
    answer:
      'Ya, e-Sijil Korban rasmi yang diperakui lengkap dengan kod QR pengesahan digital, nama peserta, nombor tag lembu RFID, dan tarikh sembelihan akan dijana secara automatik dan boleh dimuat turun dalam format PDF di portal serta dihantar melalui WhatsApp dan e-mel.',
  },
  {
    id: 'faq-18',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Adakah PIJ menyediakan laporan pelaksanaan dan agihan?',
    answer:
      'Ya. Peserta boleh menjejaki status lembu secara masa nyata di tab "Tempahan Saya". Selepas sembelihan dan agihan selesai, gambar pelaksanaan dan laporan ringkas agihan akan dipaparkan sebagai bukti amanah.',
  },
  {
    id: 'faq-19',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Bolehkah saya mewakilkan korban untuk ibu bapa atau orang lain?',
    answer:
      'Boleh. Semasa mengisi maklumat peserta tempahan, anda boleh menamakan ibu bapa, pasangan, anak-anak, atau ahli keluarga yang diniatkan (sama ada korban sunat, wajib, atau nazar) berserta lafaz wakalah yang betul.',
  },
  {
    id: 'faq-20',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Bagaimana polisi pembatalan dan pemulangan wang (H-14)?',
    answer:
      'Peserta boleh membatalkan tempahan dan menerima pemulangan wang 100% sehingga 14 hari sebelum Hari Raya Aidiladha (Tarikh Akhir: 3 Mei 2027). Selepas tarikh tersebut, ternakan telah didaftarkan secara muktamad dalam lejar veterinar DVS bagi persediaan hari korban.',
  },
  {
    id: 'faq-21',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Bagaimana jika saya perlukan bantuan atau mempunyai pertanyaan lain?',
    answer:
      'Pegawai perkhidmatan pelanggan PIJ sedia membantu anda setiap hari melalui talian WhatsApp rasmi +60 19-778 1448 atau emel ke korban@pijmfg.com. Anda juga dialu-alukan hadir membuat lawatan ladang di Mukim Senai-Kulai.',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: 'app_registration',
    title: 'Daftar Akaun',
    desc: 'Pendaftaran pantas menggunakan no. telefon & pengesahan OTP rasmi.',
    tag: 'Langkah Mudah →',
  },
  {
    step: '02',
    icon: 'sell',
    title: 'Pilih No. Tag Lembu',
    desc: 'Telusuri katalog baka, timbangan sebenar dan gambar ternakan individu.',
    tag: 'Verifikasi RFID →',
  },
  {
    step: '03',
    icon: 'credit_card',
    title: 'Pilih Mod Bayaran',
    desc: 'Pilihan bayaran Penuh atau Skim Ansuran Fleksibel (dikira berundur dari 17 Mei 2027 ke bulan semasa).',
    tag: 'Fleksibel →',
  },
  {
    step: '04',
    icon: 'handshake',
    title: 'Akad & Niat Korban',
    desc: 'Lafaz wakalah digital berpandu teks Syariah rasmi bersama pengesahan nama peserta.',
    tag: 'Rukun Korban →',
  },
  {
    step: '05',
    icon: 'payments',
    title: 'Transaksi Gateway',
    desc: 'Penyelesaian selamat melalui gerbang FPX & BayarCash dengan resit serta-merta.',
    tag: 'SSL 256-Bit →',
  },
  {
    step: '06',
    icon: 'local_fire_department',
    title: 'Hari Tasyrik Korban',
    desc: 'Penyembelihan mengikut tertib syarak di kompleks ladang PIJM bermula 10 Zulhijjah.',
    tag: 'Status Sembelih →',
  },
  {
    step: '07',
    icon: 'inventory',
    title: 'Agihan & Serahan',
    desc: 'Daging diagihkan terus kepada asnaf atau dihantar menggunakan trak sejuk beku DVS.',
    tag: 'Pek Higienik →',
  },
  {
    step: '08',
    icon: 'workspace_premium',
    title: 'Muat Turun e-Sijil',
    desc: 'Peserta menerima e-Sijil rasmi lengkap dengan gambar sembelihan & QR kod verifikasi.',
    tag: 'Selesai Berkat ✓',
  },
];
