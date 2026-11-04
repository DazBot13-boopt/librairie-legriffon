const priceFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
});

export function formatCfa(amountCfa: number): string {
  return `${priceFormatter.format(amountCfa)} FCFA`;
}
