import { useState } from 'react'

export default function NumberInput({
  label,
  value,
  onChange,
  unit = '',
  placeholder = '',
  className = ''
}) {
  const [isFocused, setIsFocused] = useState(false)

  const handleFocus = () => setIsFocused(true)
  const handleBlur = () => setIsFocused(false)

  const borderColor = isFocused ? '#d4542a' : '#e5e7eb'

  return (
    <div className={className}>
      {label && (
        <div className="text-sm text-gray-500 mb-1">
          {label}
        </div>
      )}
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="w-full pl-3 pr-10 py-3 bg-[#f5f2ed] rounded-lg font-mono transition-all duration-200"
          style={{
            border: `1px solid ${borderColor}`,
            outline: 'none'
          }}
        />
        {unit && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {unit}
          </div>
        )}
      </div>
    </div>
  )
}