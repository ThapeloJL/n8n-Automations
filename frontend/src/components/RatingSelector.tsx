import { useState } from 'react'

interface RatingSelectorProps {
  value: number
  onChange: (rating: number) => void
  error?: string
  disabled?: boolean
}

const RATING_LABELS: Record<number, string> = {
  1: 'Very Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
}

export function RatingSelector({
  value,
  onChange,
  error,
  disabled = false,
}: RatingSelectorProps) {
  const [hovered, setHovered] = useState<number>(0)
  const activeRating = hovered || value

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label="Course rating from 1 to 5"
          className="flex items-center gap-2"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= activeRating
            const isSelected = star === value

            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${star} out of 5 — ${RATING_LABELS[star]}`}
                disabled={disabled}
                onClick={() => onChange(star)}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                className={`group flex h-11 w-11 items-center justify-center rounded-xl border text-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isFilled
                    ? 'border-amber-400 bg-amber-50 text-amber-500 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-300 hover:border-amber-300 hover:text-amber-400'
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-6 w-6 transition-transform group-hover:scale-110"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            )
          })}
        </div>

        {activeRating > 0 && (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
              activeRating <= 2
                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
            }`}
          >
            {activeRating}/5 · {RATING_LABELS[activeRating]}
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  )
}
