import { createI18n } from 'vue-i18n'
import Cookies from 'js-cookie'
import en from './locales/en.json'
import zhs from './locales/zhs.json'

const messages = {
  en,
  zhs
}

const defaultLocale = 'en'

export function getLocale() {
  const cookieLocale = Cookies.get('locale') || Cookies.get('lang')
  return cookieLocale || defaultLocale
}

export function setLocale(locale: string) {
  Cookies.set('locale', locale, { expires: 365 })
  Cookies.set('lang', locale, { expires: 365 })
}

const i18n = createI18n({
  legacy: false,
  locale: getLocale(),
  fallbackLocale: defaultLocale,
  messages
})

export default i18n