// Every form on the site sends through Web3Forms to the client's inbox (the account the key was registered with).
// The access key is public by design: it only lets this site send to that inbox.
export const MAIL = 'contact@finismsolutions.com'
const KEY = '2350ee10-4294-4393-ab6f-f42dd7cdcfe9'

// fields: label -> value, shown in the email as they are named; replyTo: the visitor's email, so a reply goes to them;
// botcheck: the hidden honeypot's state (true means a bot filled it)
export async function sendForm(subject: string, fields: Record<string, string>, replyTo?: string, botcheck = false) {
  const r = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: KEY, subject, from_name: 'Finism Solutions Website', replyto: replyTo, botcheck, ...fields }),
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok || d.success === false) throw new Error(d.message || 'Send failed')
  // Google Analytics: a successful enquiry counts as a lead (the same event the previous site sent), named by its form
  const w = window as Window & { gtag?: (...a: unknown[]) => void }
  w.gtag?.('event', 'generate_lead', { form_name: subject })
}

// opens the site-wide contact form (components/ContactDialog), from any "contact" link
export const openContact = (e?: { preventDefault(): void; metaKey?: boolean; ctrlKey?: boolean }) => {
  if (e?.metaKey || e?.ctrlKey) return // let a modified click open the mail app as a plain link
  e?.preventDefault()
  window.dispatchEvent(new Event('finism:contact'))
}
