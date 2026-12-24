import React from 'react'

export const FRAME_THEME = {
  royal: {
    outer: 'bg-gradient-to-br from-amber-900 to-amber-700 p-2 sm:p-8 rounded-lg border-4 border-yellow-600 shadow-2xl',
    inner: 'bg-white/10 p-3 sm:p-6 rounded border-4 border-yellow-500',
    text: 'font-serif text-yellow-100',
    card: 'border-yellow-600 bg-white/10',
    button: 'bg-yellow-500 text-amber-950 hover:bg-yellow-400'
  },
  modern: {
    outer: 'bg-gradient-to-br from-blue-900 to-indigo-800 p-2 sm:p-8 rounded-lg shadow-2xl',
    inner: 'bg-white/10 p-3 sm:p-6 rounded border-l-4 border-r-4 border-cyan-400',
    text: 'font-sans text-cyan-100',
    card: 'border-cyan-400 bg-white/10',
    button: 'bg-cyan-400 text-blue-950 hover:bg-cyan-300'
  },
  botanical: {
    outer: 'bg-gradient-to-br from-green-200 to-green-100 p-2 sm:p-8 rounded-lg shadow-2xl',
    inner: 'bg-white/30 p-3 sm:p-6 rounded-lg border-4 border-green-300',
    text: 'font-serif text-green-800',
    card: 'border-green-300 bg-white/50',
    button: 'bg-green-700 text-white hover:bg-green-800'
  },
  default: {
    outer: 'bg-white p-2 sm:p-6 rounded-lg shadow-lg',
    inner: '',
    text: 'font-sans text-gray-900',
    card: 'border-gray-200 bg-white',
    button: 'bg-blue-600 text-white hover:bg-blue-700'
  }
}

export const themeFor = (frameStyle) => FRAME_THEME[frameStyle] || FRAME_THEME.default

export const Frame = ({ frameStyle, children }) => {
  const theme = themeFor(frameStyle)
  return (
    <div className={theme.outer}>
      <div className={theme.inner}>{children}</div>
    </div>
  )
}
