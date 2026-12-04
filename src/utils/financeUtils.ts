export function formatVndCurrency(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

export function formatCompactVnd(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1000000) {
    const millions = Math.round((amount / 1000000) * 10) / 10;
    return `${millions}M`;
  }
  if (abs >= 1000) {
    return `${Math.round(amount / 1000)}k`;
  }
  return `${amount}`;
}
