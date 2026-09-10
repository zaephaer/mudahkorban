import Image from 'next/image';
import logoImg from '../images/mudah-korban-logo.jpg';

interface MudahKorbanLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export function MudahKorbanLogo({
  variant = 'light',
  size = 'md',
  showSubtitle = true,
  className = '',
}: MudahKorbanLogoProps) {
  const isDark = variant === 'dark';

  const dimensions = {
    sm: {
      badge: 'w-9 h-9',
      title: 'text-lg',
      sub: 'text-[10px]',
      subPrefix: 'text-[9px]',
      gap: 'gap-2.5',
      yearBadge: 'text-[9px] px-1 py-0.2',
    },
    md: {
      badge: 'w-11 h-11',
      title: 'text-xl',
      sub: 'text-[11px]',
      subPrefix: 'text-[10px]',
      gap: 'gap-3',
      yearBadge: 'text-[10px] px-1.5 py-0.5',
    },
    lg: {
      badge: 'w-14 h-14',
      title: 'text-2xl',
      sub: 'text-xs',
      subPrefix: 'text-[11px]',
      gap: 'gap-3.5',
      yearBadge: 'text-xs px-2 py-0.5',
    },
  }[size];

  return (
    <div
      className={`inline-flex items-center ${dimensions.gap} select-none flex-nowrap whitespace-nowrap shrink-0 ${className}`}
    >
      {/* Yellow & Green Emblem Badge */}
      <div
        className={`relative ${dimensions.badge} rounded-2xl overflow-hidden shrink-0 shadow-md border-2 ${
          isDark
            ? 'border-amber-400/90 ring-2 ring-emerald-500/40 bg-[#002816]'
            : 'border-amber-400 ring-2 ring-emerald-800/15 bg-emerald-950'
        }`}
      >
        <Image
          src={logoImg}
          alt="Logo Mudah Korban"
          fill
          sizes="56px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-amber-300/30 pointer-events-none" />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center shrink-0 whitespace-nowrap leading-none">
        <div className="inline-flex items-center gap-2 whitespace-nowrap flex-nowrap">
          <span className={`font-display font-black tracking-tight whitespace-nowrap ${dimensions.title}`}>
            <span className={isDark ? 'text-white' : 'text-[#005a2e]'}>Mudah</span>{' '}
            <span className={isDark ? 'text-amber-400' : 'text-[#d97706]'}>Korban</span>
          </span>

          <span
            className={`font-mono font-extrabold rounded-md shadow-2xs whitespace-nowrap shrink-0 ${dimensions.yearBadge} ${
              isDark
                ? 'bg-amber-400 text-emerald-950 ring-1 ring-amber-300/60'
                : 'bg-amber-400/90 text-emerald-950 ring-1 ring-amber-500/40'
            }`}
          >
            1448H
          </span>
        </div>

        {showSubtitle && (
          <div className="inline-flex items-center gap-1.5 mt-1 whitespace-nowrap flex-nowrap leading-tight">
            <span
              className={`font-medium italic ${dimensions.subPrefix} ${
                isDark ? 'text-amber-300/80' : 'text-[#005a2e]/80'
              }`}
            >
              by
            </span>
            <span
              className={`font-bold tracking-wide uppercase ${dimensions.sub} ${
                isDark ? 'text-amber-300' : 'text-[#005a2e]'
              }`}
            >
              PIJ Manufacturing
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
