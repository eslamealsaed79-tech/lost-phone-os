import { calculate } from '../../core/calculator';

export const MAX_EXPRESSION_LENGTH = 240;
export function calculateBounded(expression: string): string {
  return expression.length > MAX_EXPRESSION_LENGTH ? 'Error' : calculate(expression);
}
export function calculatorInput(value: string, key: string): string {
  if (key === 'C' || key === 'AC') return '0';
  if (key === '⌫') return value === 'Error' || value.length <= 1 ? '0' : value.slice(0, -1);
  if (key === '±') return value === '0' || value === 'Error' ? '0' : value.startsWith('−(') && value.endsWith(')') ? value.slice(2, -1) : value.length + 3 <= MAX_EXPRESSION_LENGTH ? `−(${value})` : value;
  if (!/^[\d.+*/%()×÷−-]$/.test(key)) return value;
  const next = value === 'Error' || (value === '0' && /\d/.test(key)) ? key : value + key;
  return next.length <= MAX_EXPRESSION_LENGTH ? next : value;
}
