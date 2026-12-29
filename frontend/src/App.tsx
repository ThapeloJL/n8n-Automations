import { FeedbackForm } from './components/FeedbackForm'

export function App() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-700 ring-1 ring-indigo-200">
            Student Feedback Portal
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Share Your Course Experience
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Your feedback helps our instructors improve every lesson and support
            you better.
          </p>
        </header>

        <main>
          <FeedbackForm />
        </main>

        <footer className="mt-8 text-center text-xs text-slate-500">
          Powered by React &amp; n8n Workflow Automation
        </footer>
      </div>
    </div>
  )
}

export default App
