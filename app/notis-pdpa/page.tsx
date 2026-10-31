export default function NotisPdpaPage() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <span className="material-symbols-outlined text-lg text-amber-600">warning</span>
        <p>
          <strong>DRAF &mdash; belum disahkan.</strong> Kandungan notis ini adalah templat asas
          mengikut keperluan Seksyen 7 Akta Perlindungan Data Peribadi 2010 (PDPA). Ia{' '}
          <strong>wajib disemak dan disahkan oleh PIJ Ventures Sdn. Bhd. / peguam/pegawai
          pematuhan</strong> sebelum digunakan secara rasmi &mdash; terutamanya butiran tempoh
          simpan, pihak ketiga sebenar, dan maklumat hubungan Pegawai Perlindungan Data.
        </p>
      </div>

      <h1 className="font-display text-2xl font-extrabold text-on-surface md:text-3xl">
        Notis Perlindungan Data Peribadi (PDPA)
      </h1>
      <p className="mt-1 mb-8 text-sm text-on-surface-variant">
        Notis ini dikeluarkan selaras dengan Akta Perlindungan Data Peribadi 2010 (&ldquo;PDPA&rdquo;).
      </p>

      <div className="space-y-8 text-sm leading-relaxed text-on-surface">
        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            1. Data Peribadi Yang Dikumpul
          </h2>
          <p>
            Semasa pendaftaran akaun dan pembuatan tempahan Korban, kami mengumpul: nama penuh,
            nombor kad pengenalan (IC), nombor telefon, alamat e-mel, alamat penuh (jika
            diberikan), serta butiran peserta korban dan butiran pembayaran yang berkaitan
            dengan tempahan anda.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            2. Tujuan Pemprosesan
          </h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Mengesahkan identiti dan mengurus akaun pengguna.</li>
            <li>Memproses dan mengurus tempahan Korban Barakah / Korban Prihatin.</li>
            <li>Memproses pembayaran dan mengeluarkan resit/invois.</li>
            <li>Menjana e-Sijil Korban dan makluman berkaitan tempahan.</li>
            <li>Menghubungi anda berkenaan status tempahan, pembayaran, atau pertanyaan.</li>
            <li>Mematuhi keperluan perundangan dan rekod kewangan.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            3. Sifat Wajib Data
          </h2>
          <p>
            Pengumpulan nombor kad pengenalan, nama penuh, nombor telefon, dan e-mel adalah{' '}
            <strong>wajib</strong> untuk membuat tempahan Korban &mdash; tanpa maklumat ini kami
            tidak dapat memproses tempahan atau mengeluarkan e-Sijil/invois atas nama anda.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            4. Perkongsian Dengan Pihak Ketiga
          </h2>
          <p>
            Data peribadi anda boleh dikongsi dengan gerbang pembayaran (payment gateway) yang
            dilesenkan untuk memproses transaksi, dan pihak berkuat kuasa/kerajaan jika
            dikehendaki oleh undang-undang. Kami tidak menjual data peribadi anda kepada mana-mana
            pihak ketiga untuk tujuan pemasaran.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            5. Tempoh Simpanan
          </h2>
          <p>
            Data peribadi disimpan selagi akaun anda aktif dan tempoh selepasnya mengikut
            keperluan rekod kewangan/perundangan yang berkuat kuasa.{' '}
            <em>[Tempoh tepat belum disahkan &mdash; rujuk akauntan/peguam PIJV.]</em>
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            6. Hak Anda
          </h2>
          <p>
            Anda berhak memohon akses kepada, dan membetulkan, data peribadi anda pada bila-bila
            masa melalui halaman{' '}
            <a href="/profil" className="font-semibold text-primary hover:underline">
              Profil Saya
            </a>{' '}
            atau dengan menghubungi kami.
          </p>
        </section>

        <section>
          <h2 className="mb-2 font-display text-base font-bold text-on-surface">
            7. Hubungi Kami
          </h2>
          <p>
            Sebarang pertanyaan berkaitan notis ini atau data peribadi anda boleh dihalakan
            kepada pejabat PIJ Ventures di talian{' '}
            <a href="tel:+6072173333" className="font-semibold text-primary hover:underline">
              07-217 3333
            </a>{' '}
            atau WhatsApp{' '}
            <a
              href="https://wa.me/60196362640"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              +60 19-636 2640
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
