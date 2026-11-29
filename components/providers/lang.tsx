'use client'
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { t as translate, type I18nKey, type Lang } from '@/content/i18n'

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} })
const STORAGE_KEY = 'vt-lang'

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore persisted preference after hydration
    if (saved === 'mr' || saved === 'en') setLangState(saved)
  }, [])
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    window.localStorage.setItem(STORAGE_KEY, l)
  }, [])
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

/** Renders a translatable string; marks Marathi text with lang="mr" for screen readers and the Devanagari font. */
export function T({ k }: { k: I18nKey }) {
  const { lang } = useLang()
  const text = translate(k, lang)
  return lang === 'mr' ? <span lang="mr">{text}</span> : <>{text}</>
}
