import type { FeedbackFormData, FeedbackFormErrors } from '../types/feedback'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MAX_MESSAGE_LENGTH = 1000

/**
 * Validates all required feedback form fields and returns per-field error messages.
 */
export function validateFeedbackForm(data: FeedbackFormData): FeedbackFormErrors {
  const errors: FeedbackFormErrors = {}

  const trimmedName = data.studentName.trim()
  if (!trimmedName) {
    errors.studentName = 'Student name is required.'
  } else if (trimmedName.length < 2) {
    errors.studentName = 'Student name must be at least 2 characters.'
  }

  const trimmedEmail = data.email.trim()
  if (!trimmedEmail) {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  }

  const trimmedCourse = data.courseName.trim()
  if (!trimmedCourse) {
    errors.courseName = 'Please select or enter your course name.'
  }

  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
    errors.rating = 'Please select a rating between 1 and 5.'
  }

  const trimmedMessage = data.message.trim()
  if (!trimmedMessage) {
    errors.message = 'Feedback message is required.'
  } else if (trimmedMessage.length < 10) {
    errors.message = 'Please provide at least 10 characters of feedback.'
  } else if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Feedback message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`
  }

  return errors
}

export function hasValidationErrors(errors: FeedbackFormErrors): boolean {
  return Object.keys(errors).length > 0
}
