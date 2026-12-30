import { en, type Messages, type ProductId, type ProductText } from './locales/en.ts'
import { ru } from './locales/ru.ts'

export type { ProductId, ProductText }
export type Text = Omit<Messages, 'products'> & { products: Record<ProductId, ProductText> }

export const locales = { en, ru } satisfies Record<string, Text>
export type Locale = keyof typeof locales

export function pickLocale(preferred: readonly string[]): Locale {
  for (const language of preferred) {
    const code = language.toLowerCase().split('-')[0]
    if (Object.hasOwn(locales, code)) return code as Locale
  }
  return 'en'
}
