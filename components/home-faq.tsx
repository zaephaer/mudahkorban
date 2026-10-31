'use client';

import { useState } from 'react';
import { FAQS, FAQ_CATEGORIES, type FaqCategoryId } from '@/lib/home-content';

export function HomeFaq() {
  const [expandedFaq, setExpandedFaq] = useState<string | null>('faq-1');
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<FaqCategoryId>('umum');
  const [faqSearchQuery, setFaqSearchQuery] = useState('');

  const filtered = FAQS.filter((faq) => {
    const matchesCat = selectedFaqCategory === 'semua' || faq.category === selectedFaqCategory;
    const query = faqSearchQuery.toLowerCase().trim();
    const matchesQuery =
      !query ||
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query) ||
      faq.categoryLabel.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-6 pt-4">
      <div className="mx-auto max-w-2xl space-y-2 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          <span className="material-symbols-outlined text-sm">quiz</span>
          Soalan Lazim (FAQ)
        </span>
        <h3 className="font-display text-xl font-bold text-on-surface md:text-2xl">
          Semua Yang Anda Perlu Tahu Tentang Program Korban PIJV
        </h3>
        <p className="text-xs leading-relaxed text-on-surface-variant">
          Kami sedia menjawab soalan anda dengan telus dan jujur. &ldquo;Berkorban kerana Allah,
          berkongsi kerana amanah.&rdquo;
        </p>
      </div>

      {/* Search + category filter */}
      <div className="mx-auto max-w-4xl space-y-3">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            value={faqSearchQuery}
            onChange={(e) => setFaqSearchQuery(e.target.value)}
            placeholder="Cari soalan atau kata kunci (cth: ansuran, agihan daging, DVS, invois, akad wakalah, pembatalan H-14)..."
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest py-3 pl-10 pr-10 text-xs text-on-surface shadow-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {faqSearchQuery && (
            <button
              type="button"
              onClick={() => setFaqSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {FAQ_CATEGORIES.map((cat) => {
            const count = cat.id === 'semua' ? FAQS.length : FAQS.filter((f) => f.category === cat.id).length;
            const isSelected = selectedFaqCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedFaqCategory(cat.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-primary font-bold text-on-primary shadow-xs ring-2 ring-primary/20'
                    : 'border border-outline-variant/30 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-sm">{cat.icon}</span>
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion + side cards */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 pt-2 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-8 text-center">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/50">search_off</span>
              <h4 className="text-sm font-bold text-on-surface">Tiada Soalan Dijumpai</h4>
              <p className="mx-auto max-w-sm text-xs text-on-surface-variant">
                Tiada jawapan yang sepadan dengan carian &ldquo;{faqSearchQuery}&rdquo;. Sila cuba kata
                kunci lain atau hubungi pegawai kami.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFaqSearchQuery('');
                    setSelectedFaqCategory('umum');
                  }}
                  className="rounded-lg bg-surface-container px-3.5 py-1.5 text-xs font-semibold hover:bg-surface-container-high"
                >
                  Reset Carian
                </button>
                <a
                  href="https://wa.me/60196362640"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-on-primary hover:bg-primary-container"
                >
                  Tanya di WhatsApp
                </a>
              </div>
            </div>
          ) : (
            filtered.map((faq) => {
              const isOpen = expandedFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`overflow-hidden rounded-2xl border bg-surface-container-lowest shadow-xs transition-all ${
                    isOpen ? 'border-primary/40 ring-1 ring-primary/20' : 'border-outline-variant/30 hover:border-outline-variant'
                  }`}
                >
                  <button
                    onClick={() => setExpandedFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-surface-container-low md:p-5"
                  >
                    <div className="space-y-1 pr-2">
                      <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                        {faq.categoryLabel}
                      </span>
                      <h4 className="text-sm font-bold leading-snug text-on-surface">{faq.question}</h4>
                    </div>
                    <span
                      className={`material-symbols-outlined mt-1 shrink-0 text-xl text-primary transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      keyboard_arrow_down
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-outline-variant/20 px-4 pb-5 pt-3.5 text-xs leading-relaxed whitespace-pre-line text-on-surface-variant md:px-5">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 shadow-xs">
            <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-2">
              <span className="material-symbols-outlined material-symbols-fill text-xl text-primary">verified_user</span>
              <h4 className="font-display text-sm font-bold text-on-surface">Kenapa Memilih PIJ?</h4>
            </div>
            <ul className="space-y-3 text-xs text-on-surface-variant">
              {[
                ['Patuh Syariah', 'Setiap langkah pelaksanaan mematuhi hukum syarak Islam dan dipantau panel syariah.'],
                ['Amanah & Telus', 'Proses jelas, akad wakalah rasmi, dan laporan bergambar disediakan untuk setiap peserta.'],
                ['Ternakan Berkualiti', 'Penjagaan rapi, rumput Napier segar, dan pemeriksaan veterinar DVS berkala.'],
                ['Pengalaman > 5 Tahun', 'Berpengalaman bertahun-tahun dalam pengurusan ibadah korban dan aqiqah di Johor.'],
                ['Agihan Berkesan Asnaf', 'Daging diagihkan kepada golongan asnaf berdaftar MAIJ yang benar-benar memerlukan.'],
              ].map(([title, desc]) => (
                <li key={title} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined mt-0.5 shrink-0 text-base text-primary">check_circle</span>
                  <div>
                    <strong className="block text-on-surface">{title}</strong>
                    <span>{desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 rounded-2xl border border-white/10 bg-[#002113] p-4 text-white shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-fixed">
              <span className="material-symbols-outlined text-sm">format_quote</span>
              Komitmen Kami
            </div>
            <blockquote className="font-serif text-xs italic leading-relaxed text-white/90">
              &ldquo;Kami berjanji untuk terus menjaga kepercayaan anda dengan penuh amanah dan
              tanggungjawab. Amanah anda, ibadah mereka.&rdquo;
            </blockquote>
            <div className="border-t border-white/10 pt-1 text-[10px] text-white/60">
              PIJ Ventures Sdn. Bhd. &bull; Johor
            </div>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4 text-xs">
            <h5 className="flex items-center gap-1.5 font-bold text-on-surface">
              <span className="material-symbols-outlined text-sm text-secondary">help</span>
              Soalan Lain?
            </h5>
            <p className="text-[11px] leading-relaxed text-on-surface-variant">
              Jika anda tidak jumpa jawapan yang dicari, pegawai khidmat pelanggan kami sedia membantu:
            </p>
            <div className="space-y-1.5 pt-1">
              <a
                href="https://wa.me/60196362640"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-on-primary shadow-xs transition-colors hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-sm">chat</span>
                WhatsApp: +60 19-636 2640
              </a>
              <a
                href="mailto:korban@pijmfg.com"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-3 py-2 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-sm">mail</span>
                korban@pijmfg.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
