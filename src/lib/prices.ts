import type { Locale } from "@/i18n";

/**
 * Prices by the learner's UI language: English -> US dollars, Português (Brasil) -> Brazilian reais,
 * Français -> euros (French formatting, narrow no-break space before €). Vietnamese ("vi") is never
 * offered; it falls back to USD.
 */
export type PriceItem =
  | "month" | "year" | "lifetime"
  | "monthSale" | "yearSale" | "lifetimeSale"
  | "diamonds20" | "diamonds60" | "diamonds150"
  | "extend15" | "flower";

const NB = "\u202f";
const PRICES: Record<"en" | "pt" | "fr", Record<PriceItem, string>> = {
  en: {
    month: "$4.99", year: "$29.99", lifetime: "$79.99",
    monthSale: "$4.49", yearSale: "$26.99", lifetimeSale: "$71.99",
    diamonds20: "$0.99", diamonds60: "$1.99", diamonds150: "$4.99",
    extend15: "$0.99", flower: "$0.49",
  },
  pt: {
    month: "R$14,90", year: "R$89,90", lifetime: "R$249,90",
    monthSale: "R$13,40", yearSale: "R$80,90", lifetimeSale: "R$224,90",
    diamonds20: "R$4,90", diamonds60: "R$9,90", diamonds150: "R$24,90",
    extend15: "R$4,90", flower: "R$2,90",
  },
  fr: {
    month: `4,99${NB}€`, year: `29,99${NB}€`, lifetime: `79,99${NB}€`,
    monthSale: `4,49${NB}€`, yearSale: `26,99${NB}€`, lifetimeSale: `71,99${NB}€`,
    diamonds20: `0,99${NB}€`, diamonds60: `1,99${NB}€`, diamonds150: `4,99${NB}€`,
    extend15: `0,99${NB}€`, flower: `0,49${NB}€`,
  },
};

export function price(locale: Locale, item: PriceItem): string {
  const table = locale === "pt" || locale === "fr" ? PRICES[locale] : PRICES.en;
  return table[item];
}

export const PLAN_PRICE: Record<string, { normal: PriceItem; sale: PriceItem }> = {
  thang: { normal: "month", sale: "monthSale" },
  nam: { normal: "year", sale: "yearSale" },
  doi: { normal: "lifetime", sale: "lifetimeSale" },
};

export const DIAMOND_PRICE: Record<string, PriceItem> = {
  entry: "diamonds20",
  small: "diamonds60",
  large: "diamonds150",
};
