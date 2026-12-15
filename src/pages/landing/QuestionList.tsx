import { Link } from 'react-router-dom'
import { BAND_BG } from '../../components/CtaBand'
import { A as IMG } from './assets'
import { questions } from './copy'

// Why companies build a GCC: the five questions as outlined rows on the dark band, no scroll animation. Hovering (or
// focusing) a row fills it with the closing band's light (pale lavender with a violet glow, components/CtaBand): the
// label turns deep purple, the question black, the arrow's circle deep purple. Opacity and colour only.
export default function QuestionList({ rowH }: { rowH: string }) {
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((q) => (
        <li key={q.label}>
          <Link to={q.to} className="group relative flex items-center justify-between gap-5 overflow-hidden rounded-[14px] border border-solid border-white/25 px-5 outline-none transition-colors duration-300 hover:border-[#a98ddd] focus-visible:border-[#a98ddd] sm:px-8" style={{ minHeight: rowH }}>
            <span aria-hidden className="absolute inset-0 bg-[#eae9f4] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" style={{ backgroundImage: BAND_BG }} />
            <span className="relative py-4">
              <span className="block font-sans text-[13px] font-medium uppercase tracking-[.02em] text-[#cdb8ff] transition-colors duration-300 group-hover:text-deep group-focus-visible:text-deep lg:text-[clamp(13px,0.95vw,17px)]">{q.label}</span>
              <span className="mt-1 block font-body text-[17px] font-medium leading-snug text-white transition-colors duration-300 group-hover:text-black group-focus-visible:text-black lg:text-[clamp(17px,1.3vw,24px)]">{q.q}</span>
            </span>
            <span aria-hidden className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white transition-colors duration-300 group-hover:bg-deep group-focus-visible:bg-deep lg:h-10 lg:w-10">
              <img alt="" src={IMG.arrowInk} className="h-4 w-4 transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0" />
              <img alt="" src={IMG.arrowWhite} className="absolute h-4 w-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
