'use client'
import { useLang } from '@/components/providers/lang'

export function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <div role="group" aria-label="Language" className="inline-flex h-9 items-center rounded-full border border-border p-0.5 text-xs font-medium">
      {(['en', 'mr'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          lang={l}
          className="h-8 min-w-11 rounded-full px-2.5 cursor-pointer transition-colors aria-pressed:bg-primary aria-pressed:text-primary-foreground text-muted-foreground hover:text-foreground">
          {l === 'en' ? 'EN' : 'मरा'}
          <span className="sr-only">{l === 'en' ? ' English' : ' Marathi'}</span>
        </button>
      ))}
    </div>
  )
}
