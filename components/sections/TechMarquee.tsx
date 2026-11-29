const tools = ['Python', 'Java', 'React', 'Django', 'Spring Boot', 'PostgreSQL', 'MySQL', 'Git', 'GitHub', 'JavaScript', 'HTML', 'CSS', 'REST APIs', 'JWT']

const css = `
.vt-marquee-track{display:flex;width:max-content;animation:vt-marquee 36s linear infinite}
.vt-marquee:hover .vt-marquee-track,.vt-marquee:focus-within .vt-marquee-track{animation-play-state:paused}
@keyframes vt-marquee{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion: reduce){
  .vt-marquee-track{animation:none;width:auto;flex-wrap:wrap}
  .vt-marquee-dup{display:none}
}`

function List({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={`flex shrink-0 items-center gap-3 pr-3 ${hidden ? 'vt-marquee-dup' : ''}`}>
      {tools.map((t) => (
        <li key={t} className="whitespace-nowrap rounded-full border border-border bg-card px-5 py-2 font-mono text-sm text-muted-foreground">{t}</li>
      ))}
    </ul>
  )
}

export function TechMarquee() {
  return (
    <section aria-label="Technologies you will use" className="vt-marquee overflow-hidden border-y border-border py-6">
      <style>{css}</style>
      <div className="vt-marquee-track">
        <List />
        <List hidden />
      </div>
    </section>
  )
}
