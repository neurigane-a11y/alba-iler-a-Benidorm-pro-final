
export interface Rates {
  oficial1Hour: number;
  oficial2Hour: number;
  peonEspecialistaHour: number;
  peonOrdinarioHour: number;
  kmRate: number;
  dietaCompleta: number;
  mediaDieta: number;
  sueloM2: number;
  tabiqueM2: number;
  yesoM2: number;
  chapadoM2: number;
}

export interface QuoteItem {
  id: string;
  category: keyof Rates;
  label: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
}

export interface CalculationResult {
  items: QuoteItem[];
  subtotal: number;
  tax: number;
  total: number;
}
