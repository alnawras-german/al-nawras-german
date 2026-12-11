import { parseProse } from '@/utils/prose'
import { cn } from '@/utils/cn'

/** يعرض نص المحتوى الطويل كفقرات وعناوين وقوائم، بلا تفسير HTML. */
export default function Prose({ text, className }) {
  const blocks = parseProse(text)

  return (
    <div className={cn('space-y-4 text-sm leading-relaxed text-navy-700 sm:text-base', className)}>
      {blocks.map((block, index) => {
        if (block.type === 'h') {
          return (
            <h2 key={index} className="pt-2 text-lg font-bold text-navy-900 sm:text-xl">
              {block.text}
            </h2>
          )
        }
        if (block.type === 'ul') {
          return (
            <ul key={index} className="list-disc space-y-2 ps-5 marker:text-gold-500">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          )
        }
        if (block.type === 'quote') {
          return (
            <blockquote
              key={index}
              className="rounded-2xl border-s-4 border-gold-400 bg-sand-100/70 px-5 py-3 text-navy-800"
            >
              {block.text}
            </blockquote>
          )
        }
        return <p key={index}>{block.text}</p>
      })}
    </div>
  )
}
