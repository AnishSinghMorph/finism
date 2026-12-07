import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import { MAIL, openContact } from '../components/web3forms'

// Contact us: where Finism is, who to call (India head office, and Lamar for US clients), and the contact form.
const OFFICES = [
  { tag: 'Head office', place: 'Bengaluru, India', who: 'Finism', phone: '+91 6364819812', tel: '+916364819812' },
  { tag: 'US client contact', place: 'Chicago, Illinois', who: 'Lamar, Senior Vice President, Client Partnerships', phone: '+1 (847) 269-2871', tel: '+18472692871' },
]

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact us" title={<>Talk to <em>Finism</em></>} intro="Headquartered in Bengaluru. Serving clients globally." />
      <section className="px-6 pb-28">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2">
          {OFFICES.map((o, i) => (
            <Reveal key={o.tag} delay={i * 0.08}>
              <div className="h-full rounded-[24px] border border-hairline bg-white p-7 shadow-[0_24px_60px_-28px_rgba(59,31,112,.28)] sm:p-9">
                <p className="font-body text-[12px] font-semibold uppercase tracking-[0.18em] text-purple">{o.tag}</p>
                <p className="mt-3 font-sans text-[26px] font-medium text-deep sm:text-[30px]">{o.place}</p>
                <p className="mt-1 font-body text-[15px] text-muted">{o.who}</p>
                <a href={`tel:${o.tel}`} className="mt-6 inline-block font-sans text-[20px] font-medium text-deep underline-offset-4 hover:underline">{o.phone}</a>
              </div>
            </Reveal>
          ))}
          <Reveal className="md:col-span-2" delay={0.16}>
            <div className="flex flex-col items-start justify-between gap-5 rounded-[24px] bg-[linear-gradient(129.5deg,#3b1f70_7%,#6d3fc0_70.7%,#a98ddd_98%)] p-7 text-white sm:flex-row sm:items-center sm:p-9">
              <div>
                <p className="font-body text-[12px] font-semibold uppercase tracking-[0.18em] text-[#ffd166]">Email</p>
                <a href={`mailto:${MAIL}`} onClick={openContact} className="mt-2 inline-block font-sans text-[22px] font-medium underline-offset-4 hover:underline sm:text-[26px]">{MAIL}</a>
              </div>
              <button type="button" onClick={() => openContact()} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ffd166] px-6 font-sans text-[15px] font-bold text-deep transition-transform duration-300 hover:-translate-y-0.5">Send us a message <span aria-hidden>↗</span></button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
