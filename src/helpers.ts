export const intersectionObserver: IntersectionObserver =
  new IntersectionObserver(
    (entries): void => {
      entries.forEach((entry): void => {
        entry.target.dispatchEvent(
          new CustomEvent('intersect', { detail: entry }),
        )
      })
    },
    { rootMargin: '50%' },
  )

export const dateTimeFormatter: Intl.DateTimeFormat = new Intl.DateTimeFormat(
  'en',
  {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZoneName: 'short',
  },
)

const relativeTimeFormatter: Intl.RelativeTimeFormat =
  new Intl.RelativeTimeFormat('en', { numeric: 'always' })

const RELATIVE_TIME_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['week', 7 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
  ['second', 1000],
]

// The long units read better fractionally ("1.5 months").
const DECIMAL_UNITS = new Set<Intl.RelativeTimeFormatUnit>([
  'year',
  'month',
  'week',
])

export function formatRelativeTime(date: Date, now: Date): string {
  const diffMs = date.getTime() - now.getTime()
  const absDiffMs = Math.abs(diffMs)

  for (const [unit, ms] of RELATIVE_TIME_UNITS) {
    if (absDiffMs >= ms) {
      const value = diffMs / ms
      const roundedValue = DECIMAL_UNITS.has(unit)
        ? Math.round(value * 10) / 10
        : Math.round(value)
      return relativeTimeFormatter.format(roundedValue, unit)
    }
  }

  return relativeTimeFormatter.format(0, 'second')
}

export const starsFormatter: Intl.NumberFormat = new Intl.NumberFormat('en', {
  compactDisplay: 'short',
  maximumSignificantDigits: 3,
  notation: 'compact',
})

// The only bare timer promise here: retry backoff and the IDB open timeout.
export async function delay(ms: number): Promise<void> {
  // oxlint-disable-next-line promise/avoid-new
  await new Promise<void>((resolve): void => {
    setTimeout(resolve, ms)
  })
}

// Consecutive batches of at most `size` items.
export function chunk<T>(items: readonly T[], size: number): T[][] {
  // Guard `size < 1`: otherwise `i += size` never advances and loops forever.
  if (size < 1) return items.length > 0 ? [[...items]] : []

  const batches: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size))
  }
  return batches
}

// Sorts `newItems` in place, then binary-inserts into a copy of `existing`.
export function mergeSorted<T>(
  existing: readonly T[],
  newItems: T[],
  sortFn: (a: T, b: T) => number,
): T[] {
  newItems.sort(sortFn)

  if (existing.length === 0) return newItems
  if (newItems.length === 0) return existing as T[]

  const result = [...existing]

  let searchStart = 0

  for (const item of newItems) {
    let low = searchStart
    let high = result.length

    while (low < high) {
      // oxlint-disable-next-line eslint/no-bitwise
      const mid = (low + high) >>> 1
      if (sortFn(result[mid] as T, item) <= 0) {
        low = mid + 1
      } else {
        high = mid
      }
    }

    result.splice(low, 0, item)
    searchStart = low + 1
  }

  return result
}
