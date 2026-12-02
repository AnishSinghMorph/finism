import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ease } from './Reveal'

export type Field = { name: string; label: string; type: 'text' | 'email' | 'url' | 'textarea' | 'choice'; options?: string[]; required?: boolean; placeholder?: string; hint?: string }
type Props = { steps: { title: string; fields: Field[] }[]; subject: string; doneTitle: string; doneBody: string }

const MAIL = 'contact@finismsolutions.com'
// the same Web3Forms key the current finismsolutions.com contact form uses; submissions go to the inbox it was registered with
const KEY = '2350ee10-4294-4393-ab6f-f42dd7cdcfe9'
const check = (f: Field, v: string) => {
  if (!v.trim()) return f.required ? 'Required' : ''
  if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return 'Enter a valid email'
  if (f.type === 'url' && !/^(https?:\/\/)?[^\s.]+\.\S{2,}$/.test(v)) return 'Enter a valid website'
  return ''
}

export default function IntakeForm({ steps, subject, doneTitle, doneBody }: Props) {
  const [step, setStep] = useState(0)
  const [vals, setVals] = useState<Record<string, string>>({})
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)
  const [fail, setFail] = useState('')
  const [bot, setBot] = useState(false)
  const cur = steps[step]
  const set = (k: string, v: string) => { setVals((p) => ({ ...p, [k]: v })); setErrs((p) => ({ ...p, [k]: '' })) }

  const next = () => {
    const e = Object.fromEntries(cur.fields.map((f) => [f.name, check(f, vals[f.name] ?? '')]).filter(([, m]) => m))
    setErrs(e)
    if (Object.keys(e).length) return
    if (step < steps.length - 1) return setStep(step + 1)
    send()
  }

  const send = async () => {
    setSending(true); setFail('')
    const answers = Object.fromEntries(steps.flatMap((s) => s.fields).map((f) => [f.label, vals[f.name] ?? '']))
    const email = steps.flatMap((s) => s.fields).find((f) => f.type === 'email')
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: KEY, subject, from_name: 'Finism Solutions Website', replyto: email ? vals[email.name] : undefined, botcheck: bot, ...answers }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || d.success === false) throw new Error(d.message)
      setDone(true)
    } catch {
      setFail(`Couldn't send just now. Please try again, or email ${MAIL}.`)
    } finally { setSending(false) }
  }

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-pale p-8 md:p-12">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-purple text-white" aria-hidden>✓</span>
        <h2 className="mt-6 text-3xl font-medium">{doneTitle}</h2>
        <p className="mt-3 max-w-lg text-muted">{doneBody}</p>
      </motion.div>
    )
  }

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); next() }} className="rounded-3xl border border-hairline p-8 md:p-12">
      <input type="checkbox" name="botcheck" checked={bot} onChange={(e) => setBot(e.target.checked)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="mb-8 flex gap-2" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((_, n) => <span key={n} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${n <= step ? 'bg-purple' : 'bg-hairline'}`} />)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease }} className="space-y-6">
          <h2 className="text-2xl font-medium">{cur.title}</h2>
          {cur.fields.map((f) => (
            <div key={f.name}>
              <label htmlFor={f.name} className="block text-sm font-medium text-deep">{f.label}{f.required && <span className="text-purple"> *</span>}</label>
              {f.hint && <p className="mt-1 text-sm text-muted">{f.hint}</p>}
              {f.type === 'choice' ? (
                <div role="radiogroup" aria-label={f.label} className="mt-3 flex flex-wrap gap-2">
                  {f.options!.map((o) => (
                    <button type="button" key={o} role="radio" aria-checked={vals[f.name] === o} onClick={() => set(f.name, o)}
                      className={`rounded-full border px-5 py-2.5 text-sm transition-colors ${vals[f.name] === o ? 'border-purple bg-purple text-white' : 'border-hairline hover:border-purple'}`}>{o}</button>
                  ))}
                </div>
              ) : f.type === 'textarea' ? (
                <textarea id={f.name} rows={4} value={vals[f.name] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!errs[f.name]}
                  className="mt-2 w-full rounded-2xl border border-hairline px-4 py-3 outline-none transition-colors focus:border-purple" />
              ) : (
                <input id={f.name} type={f.type === 'url' ? 'text' : f.type} value={vals[f.name] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!errs[f.name]}
                  className="mt-2 w-full rounded-full border border-hairline px-5 py-3 outline-none transition-colors focus:border-purple" />
              )}
              {errs[f.name] && <p role="alert" className="mt-2 text-sm text-red-600">{errs[f.name]}</p>}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
      <div className="mt-10 flex items-center justify-between">
        {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="text-sm text-muted hover:text-purple">← Back</button> : <span />}
        <button type="submit" disabled={sending} className="rounded-full bg-purple px-7 py-3.5 text-[15px] font-medium text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60">{step < steps.length - 1 ? 'Continue' : sending ? 'Sending…' : 'Send'}</button>
      </div>
      {fail && <p role="alert" className="mt-4 text-right text-sm text-red-600">{fail} <a className="underline" href={`mailto:${MAIL}`}>Email us</a></p>}
    </form>
  )
}
