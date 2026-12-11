/**
 * FEL invoice total in words.
 *
 * Usage: tsx --tsconfig tests/tsconfig.json -r ./tests/register-tsx.cjs tests/fel-amount-words.test.ts
 */
import { assertEqualOrThrow } from './helpers/test-setup';
import { integerToSpanishWords, quetzalesInWords } from '../main/services/fel/amount-words';

const cases: [number, string][] = [
  [0, 'CERO'],
  [1, 'UNO'],
  [15, 'QUINCE'],
  [16, 'DIECISÉIS'],
  [21, 'VEINTIUNO'],
  [22, 'VEINTIDÓS'],
  [30, 'TREINTA'],
  [52, 'CINCUENTA Y DOS'],
  [99, 'NOVENTA Y NUEVE'],
  [100, 'CIEN'],
  [101, 'CIENTO UNO'],
  [500, 'QUINIENTOS'],
  [999, 'NOVECIENTOS NOVENTA Y NUEVE'],
  [1000, 'MIL'],
  [1001, 'MIL UNO'],
  [2100, 'DOS MIL CIEN'],
  [21000, 'VEINTIÚN MIL'],
  [31000, 'TREINTA Y UN MIL'],
  [100000, 'CIEN MIL'],
  [101000, 'CIENTO UN MIL'],
  [1000000, 'UN MILLÓN'],
  [2500000, 'DOS MILLONES QUINIENTOS MIL'],
  [21000000, 'VEINTIÚN MILLONES'],
];
for (const [value, words] of cases) {
  assertEqualOrThrow(integerToSpanishWords(value), words, `${value} in words`);
}

assertEqualOrThrow(quetzalesInWords(5200), 'CINCUENTA Y DOS CON 00/100', 'Q52.00');
assertEqualOrThrow(quetzalesInWords(5), 'CERO CON 05/100', 'Q0.05');
assertEqualOrThrow(
  quetzalesInWords(123450),
  'MIL DOSCIENTOS TREINTA Y CUATRO CON 50/100',
  'Q1,234.50',
);

console.log('\nAll FEL amount-in-words tests passed');
