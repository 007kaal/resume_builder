# Resume Builder

An AI-powered resume builder application with a React frontend and Express backend. Features an intelligent chat assistant that can help you build and modify your resume through natural language conversations.

## Architecture

```
resume_builder/
├── client/                 # React Frontend (Vite + TypeScript)
│   ├── src/
│   │   ├── api/           # API client functions
│   │   ├── components/    # React components
│   │   │   ├── chat/      # AI Chat panel
│   │   │   ├── form/      # Resume form sections
│   │   │   ├── layout/    # Header, layout components
│   │   │   ├── preview/   # Resume preview & controls
│   │   │   └── ui/        # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── store/         # Zustand state management
│   │   └── types/         # TypeScript type definitions
│   └── package.json
│
├── server/                 # Express Backend (TypeScript)
│   ├── src/
│   │   ├── db/            # SQLite database & schema
│   │   ├── routes/        # API route handlers
│   │   │   ├── resume.routes.ts  # Resume CRUD operations
│   │   │   └── chat.routes.ts    # AI chat endpoints
│   │   ├── services/      # Business logic
│   │   │   ├── resume.service.ts      # Resume data operations
│   │   │   ├── agent.service.ts       # LangChain AI agent
│   │   │   └── fileParser.service.ts  # PDF/DOC/JSON parsing
│   │   └── types/         # TypeScript type definitions
│   ├── data/              # SQLite database file
│   ├── .env               # Environment variables
│   └── package.json
│
└── README.md
```

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Zustand** for state management
- **Tailwind CSS** for styling
- **html2pdf.js** for PDF export

### Backend
- **Express.js** with TypeScript
- **SQLite** (better-sqlite3) for data persistence
- **LangChain** for AI agent orchestration
- **OpenAI GPT-4o-mini** or **Google Gemini** for AI capabilities
- **Multer** for file uploads
- **pdfjs-dist** for PDF parsing
- **Mammoth** for DOCX parsing

## Features

- Create and edit resumes with a form-based interface
- Real-time preview of your resume
- AI-powered chat assistant to modify resume via natural language
- Upload PDF/DOCX/JSON files as context for the AI
- Export resume as PDF or JSON
- Import resume from JSON
- Auto-save functionality
- Multiple AI provider support (OpenAI & Gemini)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key or Google AI API key

### Installation

1. **Clone the repository**
   ```bash
   cd resume_builder
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Configure environment variables**

   Create a `.env` file in the `server/` directory:
   ```bash
   cp server/.env.example server/.env
   ```

   Then edit `server/.env` with your API keys (see Environment Variables section below).

### Running the Application

**Terminal 1 - Start Backend:**
```bash
cd server
npm run dev
```
Server runs on http://localhost:3001

**Terminal 2 - Start Frontend:**
```bash
cd client
npm run dev
```
Frontend runs on http://localhost:5173

## Environment Variables

Create a `.env` file in the `server/` directory with the following variables:

### AI Provider Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `AI_PROVIDER` | AI provider to use: `openai` or `gemini` | No (default: `openai`) |

### OpenAI Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes (if using OpenAI) |
| `OPENAI_MODEL` | OpenAI model to use | No (default: `gpt-4o-mini`) |

### Google Gemini Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_API_KEY` | Your Google AI API key | Yes (if using Gemini) |
| `GEMINI_API_KEY` | Alternative: Your Gemini API key | Yes (if using Gemini) |
| `GEMINI_MODEL` | Gemini model to use | No (default: `gemini-1.5-flash`) |

### Server Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: `3001`) |

### Example `.env` files

**Using OpenAI:**
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4o-mini
```

**Using Gemini:**
```env
AI_PROVIDER=gemini
GOOGLE_API_KEY=your-google-api-key-here
GEMINI_MODEL=gemini-2.5-flash-lite
```

## API Endpoints

### Resume Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/resumes` | List all resumes |
| GET | `/api/resumes/:id` | Get a resume by ID |
| POST | `/api/resumes` | Create a new resume |
| PUT | `/api/resumes/:id` | Update a resume |
| DELETE | `/api/resumes/:id` | Delete a resume |
| GET | `/api/resumes/:id/export` | Export resume as JSON |
| POST | `/api/resumes/import` | Import resume from JSON |
| PATCH | `/api/resumes/:id/template` | Update resume template |

### Chat Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/:resumeId` | Send a chat message (with optional files) |
| POST | `/api/chat/:resumeId/upload` | Upload files only |
| GET | `/api/chat/:resumeId/files` | List uploaded files |
| DELETE | `/api/chat/:resumeId/files/:filename` | Remove a file |
| DELETE | `/api/chat/:resumeId` | Clear chat history and files |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

## AI Chat Assistant

The chat assistant can help you with:

- **Personal Info**: "Update my name to John Doe"
- **Work Experience**: "Add a job at Google as Software Engineer from 2020 to present"
- **Education**: "Add my Bachelor's degree in Computer Science from MIT"
- **Skills**: "Add Python, JavaScript, and React to my skills"
- **Projects**: "Add a project called Resume Builder with React and Node.js"

You can also upload your existing resume (PDF, DOCX, or JSON) and ask the assistant to extract and populate your new resume.

## Scripts

### Backend (`server/`)

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm start` | Start production server |

### Frontend (`client/`)

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

## License

MIT
