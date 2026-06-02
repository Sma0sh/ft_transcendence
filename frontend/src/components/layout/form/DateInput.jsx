export default function DateInput({ value, name, min, required, onChange, className }) {
  return (
    <div className="relative w-full">
      <input
        type="date"
        lang="en-GB"
        name={name}
        value={value}
        min={min}
        required={required}
        onChange={onChange}
        className={`w-full peer ${className ?? ''} ${!value ? 'date-empty' : ''}`}
      />
      {!value && (
        <span className="pointer-events-none absolute inset-y-0 left-0 right-10 flex items-center px-4 text-sm text-gray-500 peer-focus:hidden">
          Due date
        </span>
      )}
    </div>
  )
}
