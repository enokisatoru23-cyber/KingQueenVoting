import { categories, labels, voteField, type Category, type VoteFlags } from '@/lib/voting'

export default function CategoryTabs({ active, select, ticket }: {
  active: Category
  select: (category: Category) => void
  ticket?: VoteFlags
}) {
  return (
    <div className="grid grid-cols-6 gap-2 mb-6">
      {categories.map((category, index) => (
        <button
          key={category}
          aria-pressed={active === category}
          onClick={() => select(category)}
          className={`${index < 3 ? 'col-span-2' : 'col-span-3'} px-1 py-3 rounded-xl text-sm font-semibold transition-colors ${
            active === category ? 'bg-gold text-royal-blue' : 'bg-slate-800 text-slate-200'
          }`}
        >
          {labels[category]}
          {ticket?.[voteField(category)] && <span aria-label="Voted"> &#10003;</span>}
        </button>
      ))}
    </div>
  )
}
