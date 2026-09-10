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
            <p className="mt-0.5 font-mono text-xs font-bold text-primary">+60 19-778 1448</p>
            <div className="mt-1 text-[11px] text-on-surface-variant">
              Aktif setiap hari (Balasan segera oleh pegawai bertugas)
            </div>
          </div>
        </div>
        <a
          href="https://wa.me/60197781448?text=Salam%20PIJM,%20saya%20ingin%20bertanya%20mengenai%20Pakej%20Korban%201448H"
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
            <h4 className="text-sm font-bold text-on-surface">Pusat Ternakan &amp; Pejabat</h4>
            <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
              Kompleks Ternakan Ruminan PIJM, Mukim Senai-Kulai, 81400 Johor
            </p>
            <div className="mt-1 text-[11px] text-on-surface-variant">Waktu: Isnin – Ahad (8.30 pagi – 5.30 petang)</div>
          </div>
        </div>
        <div className="flex items-center gap-1 pt-2 text-[11px] font-bold text-secondary">
          <span className="material-symbols-outlined text-xs">verified</span>
          Lawatan Kandang &amp; Lembu Dialu-alukan
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5">
        <div className="space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <span className="material-symbols-outlined text-2xl">mail</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-on-surface">Emel &amp; Pertanyaan Korporat</h4>
            <a href="mailto:korban@pijmfg.com" className="mt-0.5 block font-mono text-xs text-primary hover:underline">
              korban@pijmfg.com
            </a>
            <div className="mt-1 text-[11px] text-on-surface-variant">Talian Meja Bantuan: +60 7-598 1448</div>
          </div>
        </div>
        <div className="pt-2 text-[11px] font-medium text-primary">Invois rasmi &amp; e-Sijil disediakan</div>
      </div>
    </div>
  );
}
