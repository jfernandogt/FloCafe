const UNITS = [
  '',
  'UNO',
  'DOS',
  'TRES',
  'CUATRO',
  'CINCO',
  'SEIS',
  'SIETE',
  'OCHO',
  'NUEVE',
  'DIEZ',
  'ONCE',
  'DOCE',
  'TRECE',
  'CATORCE',
  'QUINCE',
  'DIECISÉIS',
  'DIECISIETE',
  'DIECIOCHO',
  'DIECINUEVE',
  'VEINTE',
  'VEINTIUNO',
  'VEINTIDÓS',
  'VEINTITRÉS',
  'VEINTICUATRO',
  'VEINTICINCO',
  'VEINTISÉIS',
  'VEINTISIETE',
  'VEINTIOCHO',
  'VEINTINUEVE',
];
const TENS = [
  '',
  '',
  '',
  'TREINTA',
  'CUARENTA',
  'CINCUENTA',
  'SESENTA',
  'SETENTA',
  'OCHENTA',
  'NOVENTA',
];
const HUNDREDS = [
  '',
  'CIENTO',
  'DOSCIENTOS',
  'TRESCIENTOS',
  'CUATROCIENTOS',
  'QUINIENTOS',
  'SEISCIENTOS',
  'SETECIENTOS',
  'OCHOCIENTOS',
  'NOVECIENTOS',
];

function belowThousand(n: number): string {
  if (n === 100) return 'CIEN';
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = hundreds ? [HUNDREDS[hundreds]] : [];
  if (rest < 30) {
    if (rest) parts.push(UNITS[rest]);
  } else {
    const unit = rest % 10;
    parts.push(
      unit ? `${TENS[Math.floor(rest / 10)]} Y ${UNITS[unit]}` : TENS[Math.floor(rest / 10)],
    );
  }
  return parts.join(' ');
}

/** Before MIL or MILLONES, UNO shortens to UN and VEINTIUNO to VEINTIÚN. */
function apocope(words: string): string {
  return words.replace(/VEINTIUNO$/, 'VEINTIÚN').replace(/UNO$/, 'UN');
}

/** Whole number in Spanish capitals, e.g. 52 → `CINCUENTA Y DOS`. */
export function integerToSpanishWords(value: number): string {
  if (value === 0) return 'CERO';
  const millions = Math.floor(value / 1_000_000);
  const thousands = Math.floor((value % 1_000_000) / 1000);
  const rest = value % 1000;
  const parts: string[] = [];
  if (millions) {
    parts.push(
      millions === 1 ? 'UN MILLÓN' : `${apocope(integerToSpanishWords(millions))} MILLONES`,
    );
  }
  if (thousands) parts.push(thousands === 1 ? 'MIL' : `${apocope(belowThousand(thousands))} MIL`);
  if (rest) parts.push(belowThousand(rest));
  return parts.join(' ');
}

/** Invoice total in words, e.g. 5200 cents → `CINCUENTA Y DOS CON 00/100`. */
export function quetzalesInWords(totalCents: number): string {
  const whole = Math.floor(totalCents / 100);
  const fraction = String(totalCents % 100).padStart(2, '0');
  return `${integerToSpanishWords(whole)} CON ${fraction}/100`;
}
