import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MAIL, sendForm } from './web3forms'

// The site-wide contact form. Any "contact@finismsolutions.com" link opens it (openContact in ./web3forms); the
// message goes through Web3Forms to the client's inbox. Mounted once, in App.
const ease = [0.22, 1, 0.36, 1] as const
const FIELD = 'mt-1.5 w-full rounded-2xl border border-hairline bg-white px-4 py-3 text-[15px] text-deep outline-none transition-colors focus:border-purple'

export default function ContactDialog() {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState({ name: '', email: '', company: '', message: '' })
  const [bot, setBot] = useState(false)
  const [err, setErr] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'fail'>('idle')
  const first = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const on = () => { setOpen(true); setState((s) => (s === 'done' ? 'idle' : s)) }
    window.addEventListener('finism:contact', on)
    return () => window.removeEventListener('finism:contact', on)
  }, [])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', k)
    document.documentElement.style.overflow = 'hidden'
    const t = setTimeout(() => first.current?.focus(), 60)
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = ''; clearTimeout(t) }
  }, [open])

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV((p) => ({ ...p, [k]: e.target.value })); setErr('') }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!v.name.trim() || !v.message.trim()) return setErr('Please add your name and a message.')
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return setErr('Enter a valid email so we can reply.')
    setState('sending')
    try {
      await sendForm('Website enquiry', { Name: v.name, Email: v.email, Company: v.company, Message: v.message }, v.email, bot)
      setState('done'); setV({ name: '', email: '', company: '', message: '' })
    } catch { setState('fail') }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#140c26]/55 p-3 sm:items-center sm:p-6" onClick={() => setOpen(false)}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="contact-title" onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92svh] w-full max-w-[520px] overflow-y-auto rounded-[28px] bg-[#f9f8ff] p-7 shadow-[0_40px_80px_-30px_rgba(20,12,38,.6)] sm:p-9"
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 24, opacity: 0 }} transition={{ duration: 0.45, ease }}>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-pale hover:text-purple">✕</button>
            {state === 'done' ? (
              <div className="py-6 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-purple text-white" aria-hidden>✓</span>
                <h2 id="contact-title" className="mt-5 text-2xl font-medium">Thank you. We will be in touch.</h2>
                <p className="mt-2 text-muted">A Finism practitioner will reply to your email.</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-7 rounded-full bg-purple px-7 py-3 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-cta hover:text-deep">Close</button>
              </div>
            ) : (
              <form noValidate onSubmit={submit}>
                <input type="checkbox" name="botcheck" checked={bot} onChange={(e) => setBot(e.target.checked)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
                <p className="eyebrow">Contact</p>
                <h2 id="contact-title" className="mt-2 text-[28px] font-medium leading-tight">Tell us what you are trying to build.</h2>
                <div className="mt-6 grid gap-4">
                  <label className="block text-sm font-medium text-deep">Name <span className="text-purple">*</span><input ref={first} className={FIELD} value={v.name} onChange={set('name')} autoComplete="name" /></label>
                  <label className="block text-sm font-medium text-deep">Work email <span className="text-purple">*</span><input type="email" className={FIELD} value={v.email} onChange={set('email')} autoComplete="email" placeholder="you@yourcompany.com" /></label>
                  <label className="block text-sm font-medium text-deep">Company<input className={FIELD} value={v.company} onChange={set('company')} autoComplete="organization" /></label>
                  <label className="block text-sm font-medium text-deep">Message <span className="text-purple">*</span><textarea rows={4} className={`${FIELD} resize-none`} value={v.message} onChange={set('message')} /></label>
                </div>
                {(err || state === 'fail') && <p role="alert" className="mt-4 text-sm text-red-600">{err || `Couldn't send just now. Please try again, or email ${MAIL}.`}</p>}
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-muted">Or write to <a href={`mailto:${MAIL}`} className="text-purple underline-offset-4 hover:underline">{MAIL}</a></span>
                  <button type="submit" disabled={state === 'sending'} className="rounded-full bg-purple px-7 py-3.5 text-[15px] font-medium text-white transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-cta hover:text-deep disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Send'}</button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
