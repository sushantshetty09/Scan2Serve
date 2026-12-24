import React from 'react'

/** Accessible on/off switch. */
const Toggle = ({ checked, onChange, label, disabled = false, srOnlyLabel = false }) => (
  <label className={`inline-flex cursor-pointer items-center gap-3 ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}>
    <span className="relative inline-flex">
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="h-6 w-11 rounded-full bg-gray-300 transition-colors duration-300 peer-checked:bg-leaf peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600" />
      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ease-spring peer-checked:translate-x-5 peer-active:scale-90" />
    </span>
    <span className={srOnlyLabel ? 'sr-only' : 'text-sm font-medium text-gray-700'}>{label}</span>
  </label>
)

export default Toggle
