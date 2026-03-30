# ExpenseMind AI 🧠💰

ExpenseMind AI is an intelligent, privacy-focused expense tracker that automates financial logging using AI. It transforms manual data entry into a seamless experience via **Receipt OCR**, **Voice Input**, and **Automatic Categorization**.

## 🚀 Key Features

*   **AI Receipt Scanning**: Upload images of receipts; the system extracts items, quantities, prices, and taxes using Tesseract.js (OCR) and Google Gemini (LLM).
*   **Voice-to-Expense**: Record or speak your expenses; the AI understands natural language (e.g., "I spent $15 on lunch at Subway") and logs it instantly.
*   **Secure Privacy**: Receipt images are stored directly in **your own Google Drive**, not on our servers.
*   **Smart Categorization**: Automatically groups expenses into categories (Food, Travel, Shopping) and learns from your history.
*   **Comprehensive Reports**: Visualize your spending habits with interactive charts and monthly breakdowns.
*   **Budget Management**: Set and track limits for different categories.

## 🏗️ Architecture

The project is built as a **TypeScript Monorepo**:

*   **`apps/web`**: React + Tailwind CSS dashboard.
*   **`apps/server`**: Node.js + oRPC backend.
*   **`packages/ai`**: OCR (Tesseract) and LLM (Gemini) integration.
*   **`packages/drive`**: Google Drive API wrapper.
*   **`packages/auth`**: Google OAuth 2.0 flow.

## 🛠️ Tech Stack

*   **Frontend**: React, TypeScript, Tailwind CSS, TanStack Query.
*   **Backend**: Node.js, Express, oRPC, Zod.
*   **Database**: MongoDB (Mongoose).
*   **AI**: Google Gemini (Flash 1.5/2.0), Tesseract.js, Web Speech API.
*   **Storage**: Google Drive API.

## 🚦 Getting Started

### Prerequisites

*   Node.js (v18+)
*   MongoDB (Local or Atlas)
*   Google Cloud Console Project (with OAuth credentials and Drive API enabled)
*   Google Gemini API Key

### Installation

1.  **Clone the repository**:
    ```bash
    git clone <your-repo-url>
    cd expensemind-ai
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Setup Environment Variables**:
    Create `.env` files in `apps/server` and `apps/web` (refer to `.env.example`).

4.  **Run the project**:
    ```bash
    # From the root
    npm run dev
    ```

## 📝 Environment Variables

**Server (`apps/server/.env`):**
*   `PORT`: 4000
*   `MONGO_URI`: Your MongoDB connection string
*   `GEMINI_API_KEY`: Your Google AI API key
*   `GOOGLE_CLIENT_ID`: Google OAuth Client ID
*   `GOOGLE_CLIENT_SECRET`: Google OAuth Client Secret
*   `REDIRECT_URI`: http://localhost:5173 (or your frontend URL)
*   `JWT_SECRET`: A secure random string

**Web (`apps/web/.env`):**
*   `VITE_API_URL`: http://localhost:4000/rpc

## 📄 License

MIT License - See [LICENSE](LICENSE) for details.
