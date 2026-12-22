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
  { id: 'semua', label: 'Semua Soalan', sublabel: '13 Soalan Keseluruhan', icon: 'apps' },
  { id: 'umum', label: 'Umum', sublabel: 'Maklumat Asas Korban', icon: 'info' },
  { id: 'tempahan', label: 'Tempahan & Invois', sublabel: 'Tempahan & Pembayaran', icon: 'receipt_long' },
  { id: 'ternakan', label: 'Ternakan & Kualiti', sublabel: 'Pemakanan & Kesihatan', icon: 'pets' },
  { id: 'pelaksanaan', label: 'Pelaksanaan Korban', sublabel: 'Sembelihan Syarak', icon: 'history_edu' },
  { id: 'agihan', label: 'Agihan Daging', sublabel: 'Pilihan Agihan', icon: 'volunteer_activism' },
  { id: 'sijil', label: 'E-Sijil & Lain-Lain', sublabel: 'Sijil & Bantuan', icon: 'workspace_premium' },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'umum',
    categoryLabel: 'Umum',
    question: 'Apakah itu Program Korban PIJ Ventures (PIJV)?',
    answer:
      'Program Korban PIJ Ventures (sebelum ini dikenali sebagai PIJ Manufacturing) merupakan inisiatif ibadah korban dan aqiqah yang ditawarkan kepada orang ramai.\n\nProgram ini merangkumi pengurusan ternakan, penjagaan kesihatan, pelaksanaan penyembelihan mengikut hukum syarak, pemprosesan daging serta pengagihan kepada peserta atau penerima yang ditetapkan.',
  },
  {
    id: 'faq-2',
    category: 'umum',
    categoryLabel: 'Umum',
    question: 'Siapakah PIJ Ventures Sdn. Bhd.?',
    answer:
      'PIJ Ventures Sdn. Bhd. merupakan sebuah syarikat di bawah kumpulan PIJ Holdings Sdn. Bhd. (PIJH), iaitu cabang pelaburan dan syarikat induk perniagaan Perbadanan Islam Johor (PIJ).\n\nSebagai sebahagian daripada kumpulan korporat PIJ, PIJ Ventures meneruskan komitmen dalam bidang perniagaan dan pembangunan sosioekonomi, termasuk sektor pertanian, penternakan serta industri makanan.\n\nDengan sokongan dan pengalaman kumpulan PIJH, kami komited untuk menyediakan perkhidmatan pengurusan ibadah korban yang teratur, telus dan diyakini oleh masyarakat.',
  },
  {
    id: 'faq-3',
    category: 'umum',
    categoryLabel: 'Umum',
    question: 'Apakah perbezaan antara Korban Barakah dan Korban Prihatin?',
    answer:
      'Korban Barakah terbuka kepada orang awam dan syarikat korporat, dengan pelbagai pilihan gred lembu serta kaedah agihan daging mengikut pakej yang disertai.\n\nKorban Prihatin merupakan inisiatif kebajikan yang memberi peluang kepada peserta untuk berkongsi rezeki melalui sumbangan serendah RM60 sebulan sehingga 10 bulan. Keseluruhan daging korban akan disalurkan kepada golongan asnaf, fakir miskin dan mereka yang memerlukan.',
  },
  {
    id: 'faq-4',
    category: 'tempahan',
    categoryLabel: 'Tempahan & Invois',
    question: 'Bagaimanakah cara untuk membuat tempahan?',
    answer:
      'Tempahan boleh dibuat dengan mudah melalui portal Mudah Korban seperti berikut:\n\n1. Pilih program dan pakej korban yang dikehendaki, termasuk bilangan bahagian atau jumlah lembu.\n2. Lengkapkan maklumat peserta dan penama korban.\n3. Sempurnakan lafaz akad wakalah mengikut panduan yang disediakan.\n4. Pilih kaedah pembayaran yang tersedia, sama ada bayaran penuh atau Skim Ansuran Fleksibel.\n5. Setelah tempahan dan pembayaran berjaya, invois rasmi serta nombor rujukan tempahan akan diberikan sebagai rekod penyertaan.',
  },
  {
    id: 'faq-5',
    category: 'tempahan',
    categoryLabel: 'Tempahan & Invois',
    question: 'Apakah kaedah pembayaran yang disediakan?',
    answer:
      'Kaedah pembayaran yang disediakan adalah tertakluk pada saluran yang telah diaktifkan dalam portal.\n\nPilihan yang dinyatakan dalam maklumat program termasuk:\n• FPX (Perbankan Internet)\n• Kad Debit atau Kredit (Visa/Mastercard)\n• DuitNow QR\n• BayarCash\n• Pindahan bank secara manual dengan mengemukakan bukti pembayaran.\n\nSila rujuk pilihan pembayaran yang dipaparkan semasa proses tempahan.',
  },
  {
    id: 'faq-6',
    category: 'ternakan',
    categoryLabel: 'Ternakan',
    question: 'Dari manakah ternakan korban PIJV diperoleh?',
    answer:
      'Ternakan korban diperoleh dan diuruskan melalui operasi penternakan PIJV.\n\nTernakan diberikan penjagaan rapi serta diet pemakanan seimbang yang merangkumi rumput Napier segar dan makanan konsentrat bagi menyokong kesihatan serta tumbesarannya.',
  },
  {
    id: 'faq-7',
    category: 'ternakan',
    categoryLabel: 'Ternakan',
    question: 'Bagaimanakah PIJV memastikan ternakan sihat dan berkualiti?',
    answer:
      'Setiap ternakan dipantau dan diberikan penjagaan kesihatan secara berkala oleh pasukan operasi. Ternakan turut mempunyai rekod pengenalan melalui tag telinga bagi memudahkan pemantauan dan pengesanan.\n\nSebelum pelaksanaan korban, ternakan akan diperiksa bagi memastikan ia memenuhi syarat umur serta syarat fizikal yang ditetapkan oleh hukum syarak.',
  },
  {
    id: 'faq-8',
    category: 'pelaksanaan',
    categoryLabel: 'Pelaksanaan Korban',
    question: 'Di manakah ibadah korban akan dilaksanakan?',
    answer:
      'Pelaksanaan penyembelihan korban dirancang di Rumah Sembelihan Berpusat JPV Kempas, Johor, tertakluk kepada pengesahan dan penyelarasan pihak berkuasa berkaitan.\n\nPenyembelihan akan dilaksanakan mengikut ketetapan hukum syarak serta prosedur kebersihan dan pengendalian veterinar yang berkuat kuasa.\n\nSebarang perubahan lokasi akan dimaklumkan kepada peserta dari semasa ke semasa.',
  },
  {
    id: 'faq-9',
    category: 'agihan',
    categoryLabel: 'Agihan Daging',
    question: 'Bolehkah saya memilih kaedah agihan daging korban?',
    answer:
      'Ya. Bagi pakej Korban Barakah, peserta boleh memilih kaedah agihan yang disediakan:\n\n1. Ambil semua bahagian daging – Peserta menerima keseluruhan daging daripada bahagian korban yang disertai.\n2. Ambil 1/3 bahagian sahaja – Peserta menerima 1/3 daging dan selebihnya diagihkan kepada golongan yang memerlukan.\n3. Ambil 2/3 bahagian sahaja – Peserta menerima 2/3 daging dan selebihnya diagihkan kepada golongan yang memerlukan.\n4. Agihan sepenuhnya oleh PIJV – Keseluruhan daging diserahkan kepada PIJV untuk diagihkan kepada golongan yang memerlukan.\n\nKaedah pengambilan, penyerahan dan agihan adalah tertakluk kepada aturan serta penyelarasan pihak pengurusan.',
  },
  {
    id: 'faq-10',
    category: 'agihan',
    categoryLabel: 'Agihan Daging',
    question: 'Bagaimanakah daging korban diuruskan selepas penyembelihan?',
    answer:
      'Selepas penyembelihan, daging akan melalui proses melapah, pemotongan, penimbangan dan pembungkusan dengan mengutamakan aspek kebersihan serta keselamatan makanan.\n\nDaging yang telah diproses akan dikendalikan dan disimpan mengikut kaedah yang bersesuaian bagi mengekalkan kesegaran serta kualitinya sebelum diserahkan kepada peserta atau penerima agihan.',
  },
  {
    id: 'faq-11',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Adakah peserta akan menerima e-Sijil Korban?',
    answer:
      'Peserta akan menerima e-Sijil Korban sebagai rekod penyertaan. Sijil tersebut akan memaparkan maklumat peserta, bilangan bahagian atau ekor lembu serta tahun pelaksanaan korban.\n\nKaedah penerimaan dan muat turun e-Sijil akan dimaklumkan melalui portal atau saluran komunikasi rasmi.',
  },
  {
    id: 'faq-12',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Apakah polisi pembatalan dan pemulangan wang?',
    answer:
      'Peserta yang ingin membatalkan tempahan hendaklah mengemukakan permohonan kepada pihak pengurusan sebelum tarikh akhir tempahan yang ditetapkan, iaitu 1 Mei 2027.\n\nPermohonan akan dipertimbangkan mengikut terma dan syarat program yang diluluskan, termasuk sebarang pilihan pemindahan penyertaan ke tahun berikutnya, jika berkenaan.\n\nSebarang keputusan berkaitan pembatalan dan pemulangan wang adalah tertakluk kepada polisi rasmi PIJ Ventures.',
  },
  {
    id: 'faq-13',
    category: 'sijil',
    categoryLabel: 'E-Sijil & Lain-Lain',
    question: 'Bagaimanakah saya boleh mendapatkan bantuan atau mengemukakan pertanyaan lanjut?',
    answer:
      'Pasukan khidmat pelanggan PIJ Ventures sedia membantu bagi pertanyaan berkaitan pakej, tempahan, pembayaran dan pelaksanaan ibadah korban.\n\nAnda boleh menghubungi kami melalui saluran berikut:\n• WhatsApp: +60 19-636 2640 (Cik Nurul)\n• No Pejabat: 07-217 3333\n\nPeserta juga boleh menghubungi pihak kami untuk mendapatkan maklumat lanjut atau membuat temu janji bagi lawatan ke pejabat dan fasiliti penternakan.',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: 'app_registration',
    title: 'Daftar Akaun',
    desc: 'Daftar akaun dengan emel dan kata laluan untuk membuat tempahan.',
    tag: 'Langkah Mudah →',
  },
  {
    step: '02',
    icon: 'sell',
    title: 'Pilih Pakej Korban',
    desc: 'Pilih program dan pakej korban yang dikehendaki, termasuk bilangan bahagian atau jumlah lembu.',
    tag: 'Pakej Korban →',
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
    title: 'Akad Wakalah',
    desc: 'Lengkapkan maklumat peserta dan penama korban, serta sempurnakan lafaz akad wakalah mengikut panduan yang disediakan.',
    tag: 'Akad Wakalah →',
  },
  {
    step: '05',
    icon: 'payments',
    title: 'Pembayaran',
    desc: 'Selepas tempahan dan pembayaran berjaya, invois rasmi serta nombor rujukan tempahan diberikan sebagai rekod penyertaan.',
    tag: 'Invois Rasmi →',
  },
  {
    step: '06',
    icon: 'local_fire_department',
    title: 'Hari Korban',
    desc: 'Penyembelihan dirancang di Rumah Sembelihan Berpusat JPV Kempas, Johor, mengikut hukum syarak.',
    tag: 'Sembelihan →',
  },
  {
    step: '07',
    icon: 'inventory',
    title: 'Agihan Daging',
    desc: 'Pilih ambil semua daging, ambil 1/3 atau 2/3 bahagian, atau agihan sepenuhnya oleh PIJV.',
    tag: 'Pilihan Agihan →',
  },
  {
    step: '08',
    icon: 'workspace_premium',
    title: 'e-Sijil Korban',
    desc: 'Peserta menerima e-Sijil Korban sebagai rekod penyertaan, memaparkan maklumat peserta, bilangan bahagian atau ekor lembu serta tahun korban.',
    tag: 'Selesai Berkat ✓',
  },
];
