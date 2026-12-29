export interface FeedbackFormData {
  studentName: string
  email: string
  courseName: string
  rating: number
  message: string
}

export type FeedbackFormErrors = Partial<Record<keyof FeedbackFormData, string>>

export type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string }
