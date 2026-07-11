import { useState } from 'react'
import { X, MapPin } from 'lucide-react'

interface LocationTagInputProps {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
}

export function LocationTagInput({ value, onChange, error }: LocationTagInputProps) {
  const [input, setInput] = useState('')

  const addTag = () => {
    const trimmed = input.trim()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setInput('')
  }

  const removeTag = (tag: string) => onChange(value.filter(t => t !== tag))

  return (
    <div>
      <div
        className={`min-h-[44px] flex flex-wrap gap-1.5 p-2 rounded-lg border bg-white transition-colors ${
          error ? 'border-red-400' : 'border-gray-200 focus-within:border-teal-500'
        }`}
      >
        {value.map(tag => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200"
          >
            <MapPin size={10} />
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-0.5 hover:text-teal-900 transition-colors"
            >
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); addTag() }
          }}
          placeholder={value.length === 0 ? '+ Type a district and press Enter…' : '+ Add another…'}
          className="flex-1 min-w-[160px] text-sm text-gray-700 placeholder-gray-400 outline-none bg-transparent"
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
