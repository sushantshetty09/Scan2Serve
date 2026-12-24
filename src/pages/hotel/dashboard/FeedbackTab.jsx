import React, { useEffect, useMemo, useState } from 'react'
import { feedbackService } from '../../../firebase/services'
import { errorMessage, formatDateTime } from '../../../lib/format'
import { MessageSquare, Star } from 'lucide-react'
import SectionHeader from '../../../components/SectionHeader'

const Stars = ({ rating }) => (
  <span className="flex" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} className={`h-4 w-4 ${n <= rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
    ))}
  </span>
)

const FeedbackTab = ({ hotelId }) => {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState(0)

  useEffect(() => {
    feedbackService.getRecent(hotelId).then(setList).catch((err) => setError(errorMessage(err)))
  }, [hotelId])

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0]
    ;(list || []).forEach((f) => { counts[f.rating - 1] += 1 })
    return counts
  }, [list])

  if (error) return <div className="card bg-red-50 text-red-700">{error}</div>
  if (!list) return <div className="skeleton h-40 w-full" />

  const total = list.length
  const average = total ? list.reduce((s, f) => s + f.rating, 0) / total : 0
  const shown = filter ? list.filter((f) => f.rating === filter) : list

  return (
    <>
      <SectionHeader title="Feedback" description="What guests said after their meal. Click a star row to filter." />
      <div className="grid items-start gap-6 lg:grid-cols-3">
      <div className="card h-fit">
        <h3 className="text-xl font-bold">Guest rating</h3>
        <p className="mt-3 font-display text-6xl font-bold">{total ? average.toFixed(1) : '—'}</p>
        <p className="text-sm text-gray-500 mb-4">{total} reviews (latest 100)</p>
        {[5, 4, 3, 2, 1].map((n) => (
          <button key={n} onClick={() => setFilter(filter === n ? 0 : n)}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-gray-100 ${filter === n ? "bg-saffron/20" : ""}`} aria-pressed={filter === n}>
            <span className="w-4">{n}</span>
            <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
            <span className="flex-1 bg-gray-200 rounded h-2 overflow-hidden">
              <span className="block bg-amber-500 h-2" style={{ width: `${total ? (distribution[n - 1] / total) * 100 : 0}%` }} />
            </span>
            <span className="w-8 text-right text-gray-500">{distribution[n - 1]}</span>
          </button>
        ))}
      </div>

      <div className="lg:col-span-2 space-y-3">
        {shown.length === 0 && (
          <div className="card text-center text-gray-500">
            <MessageSquare className="h-10 w-10 mx-auto mb-2 text-gray-300" />
            No feedback yet
          </div>
        )}
        {shown.map((f, i) => (
          <div key={f.id} style={{ '--i': Math.min(i, 10) }} className="card card-hover animate-stagger p-4">
            <div className="flex justify-between items-center mb-1">
              <Stars rating={f.rating} />
              <span className="text-xs text-gray-500">
                {f.tableNumber && `Table ${f.tableNumber} · `}{formatDateTime(f.createdAt)}
              </span>
            </div>
            {f.comment ? <p className="text-gray-700 text-sm">{f.comment}</p> : <p className="text-gray-400 text-sm italic">No comment</p>}
          </div>
        ))}
      </div>
    </div>
    </>
  )
}

export default FeedbackTab
