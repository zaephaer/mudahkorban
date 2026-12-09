import Image from 'next/image';
import { DISCLAIMER_GAMBAR } from '@/lib/gred';

// A grade's cattle photo with the D11 disclaimer directly below it. `className` sizes the image
// box (e.g. 'h-48'); the caption sits outside that box so it is never cropped or overlaid.
export function GredGambar({
  src,
  alt,
  sizes,
  className = 'h-48',
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  return (
    <figure>
      <div className={`relative overflow-hidden bg-surface-container ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
      <figcaption className="px-4 pt-2 text-[10.5px] leading-snug text-on-surface-variant">
        {DISCLAIMER_GAMBAR}
      </figcaption>
    </figure>
  );
}
