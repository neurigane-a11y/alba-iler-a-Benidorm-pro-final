
import { Rates } from './types';

// Precios para presupuestar (Coste Empresa estimado para 2026 en Alicante/Benidorm)
// Se aplica un margen sobre el salario base para cubrir Seguridad Social y gastos generales
export const DEFAULT_RATES: Rates = {
  oficial1Hour: 18.50,  
  oficial2Hour: 17.20,  
  peonEspecialistaHour: 16.50,
  peonOrdinarioHour: 15.80,
  kmRate: 0.28,         
  dietaCompleta: 52.00,
  mediaDieta: 18.50,
  sueloM2: 26.00,       
  tabiqueM2: 21.00,    
  yesoM2: 11.50,       
  chapadoM2: 32.00     
};

export const CATEGORY_LABELS: Record<keyof Rates, string> = {
  oficial1Hour: 'Oficial 1ª',
  oficial2Hour: 'Oficial 2ª',
  peonEspecialistaHour: 'Peón Especialista',
  peonOrdinarioHour: 'Peón Ordinario',
  kmRate: 'Desplazamiento (Km)',
  dietaCompleta: 'Dieta Completa',
  mediaDieta: 'Media Dieta',
  sueloM2: 'Colocación Suelo',
  tabiqueM2: 'Tabiquería',
  yesoM2: 'Yeso',
  chapadoM2: 'Chapado/Alicatado'
};

export const CATEGORY_UNITS: Record<keyof Rates, string> = {
  oficial1Hour: 'h',
  oficial2Hour: 'h',
  peonEspecialistaHour: 'h',
  peonOrdinarioHour: 'h',
  kmRate: 'km',
  dietaCompleta: 'día',
  mediaDieta: 'día',
  sueloM2: 'm²',
  tabiqueM2: 'm²',
  yesoM2: 'm²',
  chapadoM2: 'm²'
};

export const CONVENIO_2026 = {
  year: 2026,
  provincia: "Alicante",
  jornadaAnual: "1736 horas",
  vacaciones: "30 días naturales",
  plusDistancia: "Mínimo 0.28€/km",
  salarios: [
    { cat: "Oficial 1ª", anual: 23754.50, mensualBruto: 1979.54, mensualNeto: 1643, horaOrd: 13.71, horaExtra: 15.95 },
    { cat: "Oficial 2ª", anual: 22194.90, mensualBruto: 1849.57, mensualNeto: 1547, horaOrd: 12.81, horaExtra: 14.88 },
    { cat: "Peón Especialista", anual: 21543.77, mensualBruto: 1795.31, mensualNeto: 1506, horaOrd: 12.43, horaExtra: 14.32 },
    { cat: "Peón Ordinario", anual: 21225.39, mensualBruto: 1768.78, mensualNeto: 1486, horaOrd: 12.25, horaExtra: 14.15 },
  ],
  notas: [
    "Pagas prorrateadas: Cálculo basado en 12 pagas (incluye prorrateo de extras).",
    "Plus Transporte: Incluido en el bruto anual (aprox. 5-7€/día efectivo).",
    "Zona Benidorm: Alta demanda suele implicar mejoras voluntarias sobre estas tablas.",
    "Retención IRPF: Estimada para trabajador soltero sin hijos."
  ]
};
