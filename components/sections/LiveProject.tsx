import { GitBranch, GitPullRequest, MessagesSquare, SearchCheck } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { SplitReveal } from '@/components/motion/SplitReveal'

const items = [
  { icon: GitBranch, title: 'Git branches', text: 'Work on your own branch, so the main code stays safe.' },
  { icon: GitPullRequest, title: 'Pull requests', text: 'Share your work as a pull request and explain what you changed.' },
  { icon: SearchCheck, title: 'Code reviews', text: 'Teammates and mentors read your code and give clear feedback.' },
  { icon: MessagesSquare, title: 'Stand-ups', text: 'Short daily check-ins: what you did, what is next, what blocks you.' },
]

export function LiveProject() {
  return (
    <section aria-labelledby="live-title" className="container-v section-v">
      <div id="live-title"><SplitReveal text="Work like a real software team" className="font-display text-3xl font-semibold md:text-5xl" /></div>
      <p className="mt-4 max-w-2xl text-muted-foreground">In the live project you join a small team and follow the same workflow companies use.</p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {items.map((it, i) => (
          <Reveal as="li" key={it.title} delay={i * 80}>
            <div className="flex h-full gap-4 rounded-[var(--card-radius)] border border-border bg-card p-6">
              <it.icon aria-hidden className="size-7 shrink-0 text-[var(--color-signal-text)]" />
              <div className="min-w-0">
                <h3 className="text-lg font-semibold">{it.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{it.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
