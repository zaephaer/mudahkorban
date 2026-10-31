export function ContactCards() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
        <div className="space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <span className="material-symbols-outlined text-2xl">chat</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">Talian WhatsApp Korban</h4>
            <p className="mt-0.5 font-mono text-xs font-bold text-primary">+60 19-636 2640</p>
            <div className="mt-1 text-[11px] text-on-surface-variant">
              Aktif setiap hari (Balasan segera oleh pegawai bertugas)
            </div>
          </div>
        </div>
        <a
          href="https://wa.me/60196362640?text=Salam%20PIJV,%20saya%20ingin%20bertanya%20mengenai%20Pakej%20Korban%201448H"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 pt-2 text-xs font-bold text-primary transition-colors hover:text-primary-container"
        >
          <span>Sembang WhatsApp Sekarang</span>
          <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </a>
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
        <div className="space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <span className="material-symbols-outlined text-2xl">location_on</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">Pusat Ternakan</h4>
            <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
              Tapak Projek Pertanian Moden, Padang Hijau Kluang
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 pt-2 text-[11px] font-bold text-secondary">
          <span className="material-symbols-outlined text-xs">verified</span>
          Temujanji lawatan dialukan
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
        <div className="space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <span className="material-symbols-outlined text-2xl">apartment</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">Pejabat</h4>
            <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
              No 14-01, Jalan Cenderasari 3, Taman Perbadanan Islam, Larkin, 80350 Johor Bahru, Johor Darul Ta&apos;zim
            </p>
            <p className="mt-1 font-mono text-xs font-bold text-primary">07-217 3333</p>
          </div>
        </div>
      </div>
    </div>
  );
}
