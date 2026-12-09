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
  if (state === 'done') return <p className="mt-6 rounded-xl bg-white/80 px-4 py-3 text-sm text-ink">Sent. We will email you the summary.</p>
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState('bad')
    setState('sending')
    try { await sendForm('Readiness Check summary request', { ...answers, ...result, Email: email }, email, bot); setState('done') } catch { setState('fail') }
  }
  return (
    <form noValidate onSubmit={send} className="mt-6 border-t-2 border-white/70 pt-6">
      <input type="checkbox" name="botcheck" checked={bot} onChange={(e) => setBot(e.target.checked)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label htmlFor="rc-email" className="text-[15px] text-ink">Want the summary? Email only if you do.</label>
      <div className="mt-4 flex gap-3">
        <input id="rc-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state !== 'sending') setState('idle') }} placeholder="you@yourcompany.com" autoComplete="email" aria-invalid={state === 'bad'}
          className="min-w-0 flex-1 rounded-full border border-transparent bg-white px-5 py-3 text-[15px] outline-none transition-colors focus:border-purple" />
        <button type="submit" disabled={state === 'sending'} className="shrink-0 rounded-full bg-purple px-7 py-3 font-sans text-[15px] font-bold text-white transition-colors duration-300 hover:bg-cta hover:text-deep disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Send'}</button>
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
      <DarkBlock fade="0px">
        <HeadHero title={<>Find your <Glow>starting point.</Glow></>} intro="Three questions, about five minutes." />
      </DarkBlock>
      <div className="h-10 lg:h-14" />
      <section className="px-4 pb-28 sm:px-6">
        {/* the note before the questions: plain grey text, two lines */}
        <p className="mx-auto mb-8 max-w-[1000px] text-center font-body text-[16px] leading-relaxed text-muted md:text-[17px]">Already running a centre? Choose that option and go straight to a Strategy Session.<br className="hidden md:block" /> You see which operating model to look at first, what to settle before you commit, and the next step that suits you.</p>
        {/* one white card: the questions on the left; once the last one is answered the card widens and the
            lavender result panel slides in on the right */}
        <div className={`mx-auto rounded-[28px] bg-white shadow-[0_30px_80px_-30px_rgba(59,31,112,.28)] transition-[max-width] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${done ? 'max-w-[1520px]' : 'max-w-2xl'}`}>
          <div className="flex flex-col gap-6 p-5 md:p-8 lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col px-3 pt-3 md:px-6" aria-live="polite">
              <div className="flex gap-4" aria-label={`Question ${Math.min(step + 1, 3)} of 3`}>
                {qs.map((_, n) => <span key={n} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${n < step || done ? 'bg-purple' : n === step ? 'bg-purple/45' : 'bg-pale'}`} />)}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={done ? 'done' : step} className="mt-9 lg:mt-11" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease }}>
                  <p className={`text-[13px] uppercase tracking-[.06em] text-purple md:text-[14px] ${done ? 'font-sans' : 'font-body'}`}>{done ? 'Your answers' : `Question ${step + 1} of 3`}</p>
                  {!done && <h2 className="mt-3 !font-sans font-medium leading-tight !tracking-normal text-deep" style={{ fontSize: 'clamp(26px, 1.9vw, 34px)' }}>{q?.title}</h2>}
                  <div className={`grid ${done ? "mt-6 md:mt-9" : "mt-6 gap-3 md:mt-8"}`}>
                    {done
                      ? qs.map((qq, n) => (
                        // each question, then the answer given to it
                        <div key={qq.key} className="mb-5 last:mb-0">
                          <p className="font-body text-[16px] leading-snug text-ink md:text-[clamp(16px,1.15vw,20px)]">{n + 1}. {qq.title}</p>
                          <p className="mt-1.5 !font-sans font-medium leading-[1.3] text-deep" style={{ fontSize: 'clamp(22px, 1.75vw, 32px)' }}>{qq.opts.find(([v]) => v === a[qq.key])?.[1]}</p>
                        </div>
                      ))
                      : q?.opts.map(([v, l], n) => (
                        <button key={v} onClick={() => pick(q.key, v)} className="group flex items-center gap-4 rounded-2xl border border-hairline bg-white px-4 py-3.5 text-left !font-sans leading-snug text-deep transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-purple hover:bg-pale focus-visible:border-purple focus-visible:outline-none md:px-5 md:py-4" style={{ fontSize: 'clamp(17px, 1.2vw, 21px)' }}>
                          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-pale font-body text-[14px] font-semibold text-purple transition-colors duration-300 group-hover:bg-purple group-hover:text-white">{n + 1}</span>
                          <span className="flex-1">{l}</span>
                          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hairline text-purple transition-[border-color,transform] duration-300 group-hover:translate-x-1 group-hover:border-purple">→</span>
                        </button>
                      ))}
                  </div>
                  {done
                    ? <button onClick={() => { setA({}); setStep(0) }} className="mt-6 text-sm text-purple underline">Start again</button>
                    : step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-muted hover:text-purple">← Back</button>}
                </motion.div>
              </AnimatePresence>
              {/* the disclaimer */}
              <p className="mt-12 flex gap-2.5 pb-3 font-body text-[13px] leading-snug text-muted md:text-[14px] lg:mt-auto lg:pt-12">
                <svg aria-hidden viewBox="0 0 24 24" className="mt-px h-[18px] w-[18px] shrink-0" fill="none"><path d="M12 3 2 20h20L12 3Z" fill="#ffd166" stroke="#d99a00" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 9.5v5" stroke="#6b4e00" strokeWidth="1.8" strokeLinecap="round" /><circle cx="12" cy="17.3" r="1.1" fill="#6b4e00" /></svg>
                <span>Preliminary, subject to detailed validation. Detailed scope, pricing and implementation planning need further discovery.</span>
              </p>
            </div>

            <AnimatePresence>
              {done && res && (
                <motion.div key="res" className="flex flex-col rounded-[22px] bg-[linear-gradient(172deg,#ebe8f4_0%,#e5dff3_55%,#b9a2e0_100%)] px-7 py-8 md:px-10 md:py-10 lg:w-[47%] lg:shrink-0"
                  initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.25, ease }}>
                  <p className="font-body text-[13px] uppercase tracking-[.06em] text-purple md:text-[14px]">Your preliminary result</p>
                  {res.review ? (
                    <>
                      <p className="mt-6 !font-sans text-deep" style={{ fontSize: 'clamp(20px, 1.45vw, 26px)' }}>Review the centre you run today.</p>
                      <p className="mt-3 text-[15px] text-ink">You already run a centre, so we start from what exists. No business case first.</p>
                    </>
                  ) : (
                    <>
                      <p className="mt-4 font-body text-[13px] uppercase text-ink md:text-[14px]">Models to look at first</p>
                      <ol className="mt-4 space-y-1.5">
                        {res.models.map((m, n) => <li key={m} className="!font-sans text-deep" style={{ fontSize: 'clamp(20px, 1.45vw, 26px)' }}><span className="mr-2 text-[0.75em] text-purple">{n + 1}</span>{m}</li>)}
                      </ol>
                      {res.note && <p className="mt-5 rounded-xl bg-white/70 px-4 py-3 text-sm text-ink">{res.note}</p>}
                    </>
                  )}
                  <div className="mt-10 lg:mt-auto lg:pt-16">
                    <p className="text-[15px] text-ink"><span className="text-purple">Settle first:</span> {res.settle}</p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                      {res.next.map((n, i) => (
                        <Link key={n.to} to={n.to} className={`rounded-full px-5 py-3 text-center font-sans text-[15px] font-bold transition-colors duration-300 ${i === 0 ? 'bg-purple text-white hover:bg-cta hover:text-deep' : 'border-2 border-purple/70 text-deep hover:bg-white/60'}`}>{n.label}</Link>
                      ))}
                    </div>
                    <SummaryByEmail
                      answers={Object.fromEntries(qs.map((qq) => [qq.title, qq.opts.find(([v]) => v === a[qq.key])?.[1] ?? '']))}
                      result={{ Result: res.review ? 'Review the centre you run today.' : `Models to look at first: ${res.models.join(', ')}`, ...(res.note ? { Note: res.note } : {}), 'Settle first': res.settle }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  )
}
