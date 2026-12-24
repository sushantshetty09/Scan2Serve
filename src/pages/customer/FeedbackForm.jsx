import React, { useState } from 'react'
import { feedbackService } from '../../firebase/services'
import { Star } from 'lucide-react'

const FeedbackForm = ({ hotelId, orderId, tableNumber, onDone }) => {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rating) return
    setStatus('sending')
    try {
      await feedbackService.submit({ hotelId, orderId, tableNumber, rating, comment })
      setStatus('sent')
      onDone?.()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return <p className="text-center text-leaf font-medium py-2">Thank you for your feedback!</p>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="font-medium text-center">How was your experience?</p>
      <div className="flex justify-center gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => setRating(n)} className="p-1">
            <Star className={`h-8 w-8 ${n <= rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />
          </button>
        ))}
      </div>
      <textarea rows={2} maxLength={500} className="input-field" placeholder="Tell us more (optional)"
        value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Comment" />
      {status === 'error' && <p className="text-sm text-brand-700">Could not send feedback. You may have already rated this order.</p>}
      <button type="submit" disabled={!rating || status === 'sending'} className="w-full btn-primary disabled:opacity-50">
        {status === 'sending' ? 'Sending...' : 'Submit feedback'}
      </button>
    </form>
  )
}

export default FeedbackForm
