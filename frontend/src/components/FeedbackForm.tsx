import { useState, type FormEvent } from 'react'
import { RatingSelector } from './RatingSelector'
import type {
  FeedbackFormData,
  FeedbackFormErrors,
  SubmissionState,
} from '../types/feedback'
import {
  MAX_MESSAGE_LENGTH,
  hasValidationErrors,
  validateFeedbackForm,
} from '../utils/validation'

const COURSE_OPTIONS = [
  'Full-Stack Web Development',
  'React & TypeScript Mastery',
  'Workflow Automation with n8n',
  'Python & Data Science',
  'UI/UX Design Fundamentals',
]

const OTHER_COURSE_VALUE = '__other__'

const INITIAL_FORM_DATA: FeedbackFormData = {
  studentName: '',
  email: '',
  courseName: '',
  rating: 0,
  message: '',
}

export function FeedbackForm() {
  const [formData, setFormData] = useState<FeedbackFormData>(INITIAL_FORM_DATA)
  const [selectedCourseOption, setSelectedCourseOption] = useState<string>('')
  const [errors, setErrors] = useState<FeedbackFormErrors>({})
  const [submission, setSubmission] = useState<SubmissionState>({
    status: 'idle',
  })

  const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL?.trim()

  const clearFieldError = (field: keyof FeedbackFormData) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleCourseSelectChange = (value: string) => {
    setSelectedCourseOption(value)
    clearFieldError('courseName')

    if (value === OTHER_COURSE_VALUE) {
      setFormData((prev) => ({ ...prev, courseName: '' }))
    } else {
      setFormData((prev) => ({ ...prev, courseName: value }))
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors = validateFeedbackForm(formData)
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors)
      setSubmission({
        status: 'error',
        message: 'Please fix the highlighted fields before submitting.',
      })
      return
    }

    if (!webhookUrl) {
      setSubmission({
        status: 'error',
        message:
          'Webhook URL is not configured. Add VITE_N8N_WEBHOOK_URL to your .env file.',
      })
      return
    }

    setErrors({})
    setSubmission({ status: 'submitting' })

    try {
      const payload = {
        studentName: formData.studentName.trim(),
        email: formData.email.trim(),
        courseName: formData.courseName.trim(),
        rating: formData.rating,
        message: formData.message.trim(),
        submittedAt: new Date().toISOString(),
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      let responseBody: { message?: string; error?: string } | null = null
      const contentType = response.headers.get('content-type') ?? ''
      if (contentType.includes('application/json')) {
        responseBody = (await response.json()) as {
          message?: string
          error?: string
        }
      }

      if (!response.ok) {
        const serverError =
          responseBody?.message ??
          responseBody?.error ??
          `Server responded with status ${response.status}.`
        throw new Error(serverError)
      }

      setSubmission({
        status: 'success',
        message:
          responseBody?.message ??
          'Thank you for your feedback! Your response has been received successfully.',
      })
      setFormData(INITIAL_FORM_DATA)
      setSelectedCourseOption('')
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to submit feedback right now. Please try again.'

      setSubmission({
        status: 'error',
        message:
          errorMessage === 'Failed to fetch'
            ? 'Could not reach the n8n webhook. Verify your n8n workflow is active and CORS is enabled.'
            : errorMessage,
      })
    }
  }

  const isSubmitting = submission.status === 'submitting'

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {submission.status === 'success' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
              clipRule="evenodd"
            />
          </svg>
          <div>
            <p className="text-sm font-semibold">Feedback Submitted</p>
            <p className="mt-0.5 text-sm text-emerald-800">
              {submission.message}
            </p>
          </div>
        </div>
      )}

      {submission.status === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
              clipRule="evenodd"
            />
          </svg>
          <div>
            <p className="text-sm font-semibold">Submission Failed</p>
            <p className="mt-0.5 text-sm text-rose-800">{submission.message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="studentName"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Student Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="studentName"
            name="studentName"
            type="text"
            autoComplete="name"
            placeholder="e.g. Thabo Mokoena"
            disabled={isSubmitting}
            value={formData.studentName}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, studentName: e.target.value }))
              clearFieldError('studentName')
            }}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
              errors.studentName
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
            }`}
          />
          {errors.studentName && (
            <p className="mt-1.5 text-sm text-rose-600">{errors.studentName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="e.g. thabo@example.com"
            disabled={isSubmitting}
            value={formData.email}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, email: e.target.value }))
              clearFieldError('email')
            }}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
              errors.email
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-sm text-rose-600">{errors.email}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="courseSelect"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Course Name <span className="text-rose-500">*</span>
        </label>
        <select
          id="courseSelect"
          name="courseSelect"
          disabled={isSubmitting}
          value={selectedCourseOption}
          onChange={(e) => handleCourseSelectChange(e.target.value)}
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
            errors.courseName
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
          }`}
        >
          <option value="">Select a course...</option>
          {COURSE_OPTIONS.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
          <option value={OTHER_COURSE_VALUE}>Other (specify below)</option>
        </select>

        {selectedCourseOption === OTHER_COURSE_VALUE && (
          <input
            id="customCourseName"
            name="courseName"
            type="text"
            placeholder="Enter your course name"
            disabled={isSubmitting}
            value={formData.courseName}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, courseName: e.target.value }))
              clearFieldError('courseName')
            }}
            className={`mt-2.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
              errors.courseName
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
            }`}
          />
        )}

        {errors.courseName && (
          <p className="mt-1.5 text-sm text-rose-600">{errors.courseName}</p>
        )}
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-slate-700">
          Overall Rating <span className="text-rose-500">*</span>
        </span>
        <RatingSelector
          value={formData.rating}
          disabled={isSubmitting}
          error={errors.rating}
          onChange={(rating) => {
            setFormData((prev) => ({ ...prev, rating }))
            clearFieldError('rating')
          }}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="message"
            className="block text-sm font-medium text-slate-700"
          >
            Feedback Message <span className="text-rose-500">*</span>
          </label>
          <span className="text-xs text-slate-400">
            {formData.message.length} / {MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Share what you enjoyed, what could be improved, or any questions you have..."
          disabled={isSubmitting}
          value={formData.message}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, message: e.target.value }))
            clearFieldError('message')
          }}
          className={`w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 ${
            errors.message
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
          }`}
        />
        {errors.message && (
          <p className="mt-1.5 text-sm text-rose-600">{errors.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400"
      >
        {isSubmitting ? (
          <>
            <svg
              className="h-4 w-4 animate-spin text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647Z"
              />
            </svg>
            Submitting Feedback...
          </>
        ) : (
          'Submit Feedback'
        )}
      </button>
    </form>
  )
}
