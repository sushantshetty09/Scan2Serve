import React from 'react'

/** Consistent title row for dashboard sections: title + description on the left, actions on the right. */
const SectionHeader = ({ title, description, children }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h2 className="page-title">{title}</h2>
      {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
  </div>
)

export default SectionHeader
