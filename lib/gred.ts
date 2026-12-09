// Single source of truth for the 4 Korban Barakah grades (1448H): prices, weights, images.
// Pure module (no "@/" alias, no Prisma) so node --test and prisma/seed.ts can import it.
// NOTE: images are placeholders; real per-grade photos are pending from PIJV (D11).

export const DISCLAIMER_GAMBAR =
  "Gambar adalah untuk tujuan ilustrasi sahaja. Rupa dan ciri sebenar ternakan mungkin berbeza.";

export interface Gred {
  slug: "b" | "a" | "super-a" | "premium";
  namaGred: string;
  hargaBahagian: number;
  hargaEkor: number;
  beratMinKg: number | null;
  beratMaxKg: number | null;
  gambar: string;
}

export const GRED_LIST: readonly Gred[] = [
  {
    slug: "b",
    namaGred: "Gred B",
    hargaBahagian: 891,
    hargaEkor: 5655,
    beratMinKg: 290,
    beratMaxKg: 320,
    gambar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDWBWnp70B4AS-y849hA5zVC0g0M09ngJndaQJBvHRDoLDU5eLDjYOQfDtCeG_1rDYRdWni6qku9RtVE8aQb0IcSLR6GPVVBmie2JOjargGldgThgVGBTWNgzBxVAvAy7Cw2tklcsjV2GPb26DPJJ9SBsd0y6oUw2je--BY0Gk7NRWIs-0lTN7BvBmguP-lSTDUWRARrnxQr9SLekFjY4NBJ9oIM1BBv0WqPjtIFOxDgbMqfntpJjcR",
  },
  {
    slug: "a",
    namaGred: "Gred A",
    hargaBahagian: 973,
    hargaEkor: 6232,
    beratMinKg: 380,
    beratMaxKg: 410,
    gambar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBpCdK4F0Sf_McYZyJFe0mI3dQQ4lNxKvi2MHK7UIElSBDZOKP67FT8Ef05Gvcy2KPFxYDI7olroNKkdHe3stWULtaS-tvzQojhbLN8CqxtFJO3cissntYx8BuxzJbmb2g_ysN8RuE4afFgul6qrU32Oj7FT3xV6rRGReyMl79u4rQ9YYTWT5jz1vL1dhhSotmqopOdELlt_3x_Y1D4klEDTjD8Z-S79ZkL2gT3GdnJSIR310NcZsEb",
  },
  {
    slug: "super-a",
    namaGred: "Super A",
    hargaBahagian: 1200,
    hargaEkor: 7818,
    beratMinKg: 480,
    beratMaxKg: 520,
    gambar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAbmi-LhnnbYfFTlBXc5TdrNWZStzlRfbTqA6zrRLTvNZS3aXB65H1x5n7FtwE2dNzJWksNlPTozvdEG_zeWJdjwlz5k7eqoMSku_RgbN224OC6B4zBy1vU_SE14ASnaxpk_LMk20HGu5FWeu_fnMZdn__N2tSWDOo-048_6O_sdlpBnQrjt-BCpQQTdeAiybKvL1dEkJm5ip0RyP9exrE_M2smge2sDCnDVz2ZN77iq8GAU_IiABBK",
  },
  {
    slug: "premium",
    namaGred: "Premium",
    hargaBahagian: 1349,
    hargaEkor: 8848,
    beratMinKg: null,
    beratMaxKg: null,
    gambar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAlJG9hqXgyp051qqR1txM0FQVAxvMOCXn5TuqDMKPwmqoWVi9dww0niUOlg1czsQXPGt7kV7V9e5TwWEF3QuYhF7qQO1GfntPX6nWlq3gaH6AGdXdYlyjhtYhFXY69WyugAol9oBTKGBihaXF-y8xSTnGQp7MX7Mv6vplxYui27TlYTAreL6HWf8z3Hq9I26sGaZS-M4xVQu_1r9uqekzKxgM2UyD3Hzb5s4HuKcL5H0TAhlabFfyk",
  },
];

export function gredBySlug(slug: string | undefined): Gred | undefined {
  return GRED_LIST.find((g) => g.slug === slug);
}

export function gredByNama(namaGred: string): Gred | undefined {
  return GRED_LIST.find((g) => g.namaGred === namaGred);
}
