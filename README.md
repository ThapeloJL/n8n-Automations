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

## Part 1: Front-End Setup (React)

1. Navigate to the frontend directory:
   ```bash
   cd student-feedback-system/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from `.env.example` and set your n8n Webhook URL:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   VITE_N8N_WEBHOOK_URL=http://localhost:5678/webhook-test/student-feedback
   ```
   > Use `/webhook-test/...` while testing in the n8n editor, and switch to `/webhook/...` once the workflow is **Active**.
4. Start the development server:
   ```bash
   npm run dev
   ```

### Front-End Features Implemented
- **Required Fields**: Student Name, Email Address, Course Name (dropdown + custom "Other" input), Rating (1–5), Feedback Message, Submit Button.
- **Client-Side Validation**: Inline field errors for empty/short names, invalid email format, missing course, unselected rating, and short/over-limit messages.
- **Fetch API Integration**: Sends a `POST` JSON payload and displays clear success or error banners based on the n8n response.
- **Responsive Design**: Mobile-first layout built with Tailwind CSS.

---

## Part 2: n8n Workflow Setup

### 1. Import the Workflow
1. Open your n8n dashboard (n8n Cloud or local `npx n8n`).
2. Click **Add workflow** → **⋮ (Menu)** → **Import from File...**
3. Select `student-feedback-system/n8n/student-feedback-workflow.json`.

### 2. Configure Google Sheets
1. Create a new Google Sheet with the following header row in `Sheet1` (`A1:H1`):
   `Timestamp` | `Student Name` | `Email` | `Course Name` | `Rating` | `Feedback Message` | `Status` | `Priority`
2. Open the **Google Sheets - Store Feedback** node in n8n.
3. Connect your Google Sheets OAuth2 credential and replace `YOUR_GOOGLE_SHEET_ID` with your sheet's ID (from the Google Sheet URL).

### 3. Configure Email Notification
1. Open the **Send Thank-You Email** node in n8n.
2. Add your SMTP or Gmail credential (or swap this node for the **Gmail** node if using Google OAuth).
3. Update `fromEmail` to your sender email address.

### 4. Activate & Test
1. Copy the **Webhook URL** from the **Webhook - Receive Feedback** node into `frontend/.env`.
2. Click **Test workflow** in n8n (or toggle **Active** ON for production URL).
3. Submit the React form and verify:
   - Invalid requests return HTTP `400` with an error message.
   - Ratings `<= 2` are marked `🚨 Needs Immediate Attention` (`High` priority).
   - Ratings `> 2` are marked `✅ Positive Feedback` (`Normal` priority).
   - The row appears in Google Sheets and the student receives the thank-you email.

---

## Node-by-Node Overview (For Loom Video)

1. **Webhook - Receive Feedback**: Listens for `POST` JSON submissions from the React app with CORS enabled (`Access-Control-Allow-Origin: *`) and waits for a `Respond to Webhook` node.
2. **Validate Feedback Data (Code)**: Checks that `studentName`, `email`, `courseName`, `rating` (1–5), and `message` are present and valid.
3. **Is Data Valid? (If)**: Branches invalid requests to **Respond 400 - Validation Error** and valid requests to rating evaluation.
4. **Evaluate Rating (<= 2) (If)**: Checks if `rating <= 2`:
   - **True** → **Mark Needs Follow-Up** (`🚨 Needs Immediate Attention`, `High` priority)
   - **False** → **Mark Positive Feedback** (`✅ Positive Feedback`, `Normal` priority)
5. **Google Sheets - Store Feedback**: Appends the submission and status to `Sheet1`.
6. **Send Thank-You Email**: Emails the student confirming their feedback was received.
7. **Respond 200 - Success**: Returns a JSON success confirmation back to the React app.

---


