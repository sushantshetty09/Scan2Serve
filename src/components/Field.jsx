import React from 'react'

/**
 * Labelled input with an optional leading icon and hint.
 * Pass `as="textarea"` or `as="select"` for other controls; remaining props go to the control.
 */
const Field = ({ id, label, icon: Icon, hint, as = 'input', className = '', children, ...props }) => {
  const Control = as
  const padded = Icon ? 'pl-10' : ''
  return (
    <div className={className}>
      {label && <label htmlFor={id} className="field-label">{label}</label>}
      <div className="relative">
        {Icon && (
          <Icon
            className={`pointer-events-none absolute left-3.5 h-4 w-4 text-gray-400 ${as === 'textarea' ? 'top-3.5' : 'top-1/2 -translate-y-1/2'}`}
            aria-hidden="true"
          />
        )}
        <Control id={id} className={`input-field ${padded}`} {...props}>{children}</Control>
      </div>
      {hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

export default Field
