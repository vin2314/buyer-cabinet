const rubWhole = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

const rubExact = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 2,
})

// Деньги везде храним в копейках, копейки показываем только если они есть
export function formatMoney(kopecks: number): string {
  return kopecks % 100 === 0 ? rubWhole.format(kopecks / 100) : rubExact.format(kopecks / 100)
}

export function formatEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, '$1–$2')
}

export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1]
  return forms[2]
}

export function shippingRange(etas: string[]): string | null {
  const unique = [...new Set(etas)]
  if (unique.length === 0) return null
  if (unique.length === 1) return formatEta(unique[0])

  const ranges = unique
    .map((eta) => eta.match(/^(\d+)-(\d+)/))
    .filter((m): m is RegExpMatchArray => m !== null)

  if (ranges.length < 2) return unique.map(formatEta).join('; ')

  const minDay = Math.min(...ranges.map((r) => Number(r[1])))
  const maxDay = Math.max(...ranges.map((r) => Number(r[2])))
  return minDay + '–' + maxDay + ' рабочих дней после оплаты'
}
