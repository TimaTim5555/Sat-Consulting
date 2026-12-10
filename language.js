import { createContext, createElement, useContext, useEffect, useState } from 'react'
import kazakh from './kazakh.js'

const LanguageContext = createContext(null)
const storageKey = 'sat-language'
const pageTitle = 'Sat cunsulting group — визовое агентство в Алматы'
const pageDescription = 'Sat cunsulting group — помощь с туристическими визами в страны Шенгена и США и студенческой визой F-1.'

function translate(text) {
  const key = text.trim()
  return Object.hasOwn(kazakh, key) ? text.replace(key, () => kazakh[key]) : text
}

export function LocaleProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem(storageKey) === 'kk' ? 'kk' : 'ru' } catch { return 'ru' }
  })
  const locale = language === 'kk' ? 'kk-KZ' : 'ru-RU'
  const t = language === 'kk' ? translate : text => text
  const formatter = new Intl.DateTimeFormat(locale, {dateStyle:'long'})
  const formatDate = date => formatter.format(date)
  const formatTripDate = value => formatDate(new Date(value+'T12:00:00'))

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t(pageTitle)
    document.querySelector('meta[name=description]')?.setAttribute('content',t(pageDescription))
    try { localStorage.setItem(storageKey,language) } catch {}
  },[language])

  return createElement(LanguageContext.Provider, {value:{language,setLanguage,locale,t,formatDate,formatTripDate}},children)
}

export function useLanguage() {
  return useContext(LanguageContext)
}
