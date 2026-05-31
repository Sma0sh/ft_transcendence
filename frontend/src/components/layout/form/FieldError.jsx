import React from 'react'

/**
 * Inline field error display — shows validation messages below inputs.
 * Usage: <FieldError errors={errors} field="email" />
 */
function FieldError({ errors, field }) {
  if (!errors || !errors[field]) return null

  const fieldErrors = Array.isArray(errors[field]) ? errors[field] : [errors[field]]

  return (
    <p className="text-red-400 text-xs mt-1">
      {fieldErrors.join('. ')}
    </p>
  )
}

/**
 * Returns additional border class when field has an error.
 * Usage: className={`base-classes ${inputErrorClass(errors, 'email')}`}
 */
export function inputErrorClass(errors, field) {
  if (!errors || !errors[field]) return ''
  return 'border-red-500/60'
}

export default FieldError
