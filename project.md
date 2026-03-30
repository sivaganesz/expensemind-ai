Generate a complete end-to-end project called "ExpenseMind AI" — an AI-powered expense tracker that allows users to track expenses via manual input, receipt image upload, or voice input. The system should automatically extract item names, quantities, prices, and categories from receipts or voice, store structured expenses in a database, and store receipt images securely in the user’s Google Drive using Google OAuth. 

Requirements:

1. **Architecture**: 
   - Provide a complete architecture diagram showing frontend, backend, AI modules, database, authentication, and Google Drive storage. 
   - Explain data flow from user input (manual/receipt/voice) → OCR & LLM parsing → category detection → database → user view. 
   - Highlight AI integration points (OCR and LLM parsing) and voice input pipeline.

2. **Tech Stack**:
   - Frontend: React + TypeScript + Tailwind CSS
   - Backend: Node.js + TypeScript + oRPC for modular APIs
   - Database: MongoDB (local or Atlas)
   - Authentication: Google OAuth 2.0 (login + Drive file access, limited scope `drive.file`)
   - AI: 
     - OCR: Tesseract.js (local) or Google Vision API
     - LLM parsing: Google Gemini CLI (free tier)
     - Speech-to-Text: Browser Web Speech API
   - Storage: Google Drive per user (no server-side storage)

3. **Project Structure** (monorepo):
   - `/apps/web` → React frontend (upload, voice, manual entry, expense list, report visualization)
   - `/apps/server` → Node backend + oRPC (expense APIs, AI modules, Google Drive module, authentication)
   - `/packages/ai` → OCR + LLM parsing services
   - `/packages/drive` → Google Drive integration module
   - `/packages/auth` → Google OAuth module

4. **Database Schema**:
   - User: userId, name, email, googleDriveId, etc.
   - Expense: userId, date, total, category, driveFileId, items
   - Expense Item: name, quantity, price, category

5. **Functional Requirements**:
   - Manual expense entry
   - Receipt image upload → OCR → LLM → structured expense → DB
   - Voice input → STT → LLM → structured expense → DB
   - Auto-categorization of items
   - Store receipt file reference in user’s Google Drive securely
   - Generate monthly expense reports
   - Show item images optionally

6. **Step-by-Step Setup Instructions**:
   - Install Node.js, React, MongoDB,
   - Clone monorepo structure
   - Configure environment variables: `MONGO_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - Run backend and frontend servers
   - Run AI parsing pipeline
   - Run OAuth and Google Drive integration

7. **Testing**:
   - Unit tests for backend APIs
   - Integration tests for AI modules
   - Frontend UI tests
   - End-to-end tests for all input types (manual, receipt, voice)
   - Provide example test cases

8. **Deployment**:
   - Scripts for local deployment
   - Instructions for deploying frontend (Vercel/Netlify) and backend (Railway/Render)
   - Environment setup for production

9. **Documentation**:
   - README.md with setup, usage, architecture diagram, and instructions
   - Example `.env.example` file
   - Architecture diagram image (can be placeholder)

10. **Performance & UX Instructions**:
   - Optimize for low latency: OCR locally → send text to LLM, not image
   - Voice input real-time using browser Web Speech API
   - Display loader/progress while scanning or parsing
   - Provide per-user privacy and secure storage

11. **Output Expectations**:
   - Fully functional project after generation
   - Modular folder structure
   - All APIs working with MongoDB
   - AI parsing module integrated
   - Google Drive upload and retrieval functional
   - Frontend and backend connected

Generate all code, modules, scripts, and instructions so that the project can run immediately after generation, without requiring additional manual scaffoldingca