import React from 'react'

/** Standard Indian veg / non-veg indicator. */
const VegMark = ({ isVeg, className = '' }) => (
  <span
    className={`inline-flex items-center justify-center h-4 w-4 border-2 rounded-sm bg-white shrink-0 ${
      isVeg ? 'border-green-600' : 'border-red-700'
    } ${className}`}
    title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    role="img"
  >
    <span className={`h-2 w-2 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-700'}`} />
  </span>
)

export default VegMark
