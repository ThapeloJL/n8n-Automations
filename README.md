# Student Feedback Collection System (React + n8n)

A full-stack feedback collection system where students submit course feedback through a responsive React application, and an n8n workflow validates, categorizes, stores, and sends automated thank-you emails.

---

## Project Structure

```text
student-feedback-system/
├── frontend/                         # React + TypeScript + Vite + Tailwind CSS app
│   ├── src/
│   │   ├── components/
│   │   │   ├── FeedbackForm.tsx      # Form state, validation, Fetch API submission
│   │   │   └── RatingSelector.tsx    # Interactive 1-5 star rating control
│   │   ├── types/feedback.ts         # TypeScript interfaces
│   │   ├── utils/validation.ts       # Client-side validation rules
│   │   ├── App.tsx                   # Page layout
│   │   └── main.tsx
│   ├── .env.example                  # Sample env file for VITE_N8N_WEBHOOK_URL
│   └── package.json
├── n8n/
│   └── student-feedback-workflow.json # Importable n8n workflow
└── README.md
```

---

### Author
- Thapelo Legote , Full-Stack AI Engineer Student at Zaio





