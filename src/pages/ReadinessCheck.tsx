import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { DarkBlock } from '../components/DarkHero'
import HeadHero, { Glow } from '../components/HeadHero'
import { ease } from '../components/Reveal'
import { readiness, type Answers } from '../readiness'
import { MAIL, sendForm } from '../components/web3forms'

const qs: { key: keyof Answers; title: string; opts: [string, string][] }[] = [
  { key: 'stage', title: 'Where are you today?', opts: [['exploring', 'Exploring whether a GCC fits'], ['planning', 'Planning to set one up'], ['running', 'Already running a centre']] },
  { key: 'size', title: 'How large do you expect the centre to be?', opts: [['small', 'Under 50 people'], ['mid', '50 to 150'], ['large', '150 or more']] },
  { key: 'focus', title: 'What matters most right now?', opts: [['talent', 'Talent and capacity'], ['case', 'The business case'], ['control', 'Control and service quality']] },
]

// optional: the visitor leaves an email to get the summary; it goes (with the answers and result) to Finism's inbox
function SummaryByEmail({ answers, result }: { answers: Record<string, string>; result: Record<string, string> }) {
  const [email, setEmail] = useState('')
  const [bot, setBot] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'fail' | 'bad'>('idle')
  if (state === 'done') return <p className="mt-6 rounded-xl bg-white px-4 py-3 text-sm text-ink">Sent. We will email you the summary.</p>
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState('bad')
    setState('sending')
    try { await sendForm('Readiness Check summary request', { ...answers, ...result, Email: email }, email, bot); setState('done') } catch { setState('fail') }
  }
  return (
    <form noValidate onSubmit={send} className="mt-6 border-t border-purple/15 pt-5">
      <input type="checkbox" name="botcheck" checked={bot} onChange={(e) => setBot(e.target.checked)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label htmlFor="rc-email" className="text-sm text-deep">Want the summary? Email only if you do.</label>
      <div className="mt-2 flex gap-2">
        <input id="rc-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state !== 'sending') setState('idle') }} placeholder="you@yourcompany.com" autoComplete="email" aria-invalid={state === 'bad'}
          className="min-w-0 flex-1 rounded-full border border-hairline bg-white px-4 py-2.5 text-[15px] outline-none transition-colors focus:border-purple" />
        <button type="submit" disabled={state === 'sending'} className="shrink-0 rounded-full border border-purple/30 px-5 py-2.5 text-[15px] font-medium text-purple transition-colors hover:border-purple disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Send'}</button>
      </div>
      {state === 'bad' && <p role="alert" className="mt-2 text-sm text-red-600">Enter a valid email</p>}
      {state === 'fail' && <p role="alert" className="mt-2 text-sm text-red-600">Couldn't send just now. Please try again, or email {MAIL}.</p>}
    </form>
  )
}

export default function ReadinessCheck() {
  const [a, setA] = useState<Partial<Answers>>({})
  const [step, setStep] = useState(0)
  const done = step >= qs.length
  const res = done ? readiness(a as Answers) : null
  const pick = (k: keyof Answers, v: string) => { setA((p) => ({ ...p, [k]: v })); setStep((s) => s + 1) }
  const q = qs[step]

  return (
    <>
      {/* the Insights pages' purple opening; illustration to come (art={...}) */}
      <DarkBlock fade="0px" round={false}>
        <HeadHero title={<>Find your <Glow>starting point.</Glow></>} intro="Three questions, about five minutes. Already running a centre? Choose that option and go straight to a Strategy Session. You see which operating model to look at first, what to settle before you commit, and the next step that suits you." />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-6 pb-28">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[1.1fr_0.9fr]">
          <div className="min-h-[26rem] rounded-3xl border border-hairline p-8 md:p-10">
            <div className="mb-8 flex gap-2" aria-label={`Question ${Math.min(step + 1, 3)} of 3`}>
              {qs.map((_, n) => <span key={n} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${n < step ? 'bg-purple' : n === step ? 'bg-purple/40' : 'bg-hairline'}`} />)}
            </div>
            <AnimatePresence mode="wait">
              {!done && q ? (
                <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease }}>
                  <p className="eyebrow">Question {step + 1} of 3</p>
                  <h2 className="mt-3 text-3xl font-medium">{q.title}</h2>
                  <div className="mt-8 grid gap-3">
                    {q.opts.map(([v, l]) => (
                      <motion.button key={v} whileHover={{ x: 6 }} whileTap={{ scale: 0.98 }} onClick={() => pick(q.key, v)} className="group flex items-center justify-between rounded-2xl border border-hairline px-6 py-5 text-left text-lg text-deep transition-colors hover:border-purple hover:bg-pale">
                        {l}<span aria-hidden className="text-purple opacity-0 transition-opacity group-hover:opacity-100">→</span>
                      </motion.button>
                    ))}
                  </div>
                  {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-muted hover:text-purple">← Back</button>}
                </motion.div>
              ) : (
                <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
                  <p className="eyebrow">Your answers</p>
                  <ul className="mt-4 space-y-2 text-lg text-deep">
                    {qs.map((qq) => <li key={qq.key}>{qq.opts.find(([v]) => v === a[qq.key])?.[1]}</li>)}
                  </ul>
                  <button onClick={() => { setA({}); setStep(0) }} className="mt-8 text-sm text-purple underline">Start again</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="rounded-3xl bg-pale p-8 md:p-10" aria-live="polite">
            <p className="eyebrow">Your preliminary result</p>
            <AnimatePresence mode="wait">
              {!res ? (
                <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 text-lg text-muted">Answer the three questions to see it.</motion.p>
              ) : (
                <motion.div key="res" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
                  {res.review ? (
                    <>
                      <h3 className="mt-4 text-3xl font-medium">Review the centre you run today.</h3>
                      <p className="mt-3 text-muted">You already run a centre, so we start from what exists. No business case first.</p>
                    </>
                  ) : (
                    <>
                      <h3 className="mt-4 text-sm uppercase tracking-[0.14em] text-purple">Models to look at first</h3>
                      <ol className="mt-3 space-y-2">
                        {res.models.map((m, n) => <li key={m} className="font-sans text-2xl text-deep"><span className="mr-3 text-base text-purple">{n + 1}</span>{m}</li>)}
                      </ol>
                      {res.note && <p className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-ink">{res.note}</p>}
                    </>
                  )}
                  <p className="mt-6 text-sm text-muted"><span className="text-deep">Settle first:</span> {res.settle}</p>
                  <div className="mt-6 flex flex-col gap-2">
                    {res.next.map((n, i) => (
                      <Link key={n.to} to={n.to} className={`rounded-full px-6 py-3.5 text-center text-[15px] font-medium ${i === 0 ? 'bg-purple text-white transition-colors duration-300 hover:bg-cta hover:text-deep' : 'border border-purple/30 text-purple'}`}>{n.label}</Link>
                    ))}
                  </div>
                  <SummaryByEmail
                    answers={Object.fromEntries(qs.map((qq) => [qq.title, qq.opts.find(([v]) => v === a[qq.key])?.[1] ?? '']))}
                    result={{ Result: res.review ? 'Review the centre you run today.' : `Models to look at first: ${res.models.join(', ')}`, ...(res.note ? { Note: res.note } : {}), 'Settle first': res.settle }} />
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mt-8 text-xs text-muted">Preliminary, subject to detailed validation. Detailed scope, pricing and implementation planning need further discovery.</p>
          </div>
        </div>
      </section>
    </>
  )
}
