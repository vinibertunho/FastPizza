export function formatCepInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  const hasTrailingHyphen = /[\p{Pd}]\s*$/u.test(value);
  if (digits.length > 5 || (digits.length === 5 && hasTrailingHyphen)) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}
