## 🎯 Overview

This is a full-stack chat application with LLM integration that allows users to:
- Have conversations with an AI assistant using Google Gemini
- Create and manage multiple chat sessions
- View inline project plan previews with expandable workstreams and deliverables
- Switch between different AI models on the fly

The application consists of:
- **Backend**: Fastify-based API server with in-memory chat storage
- **Frontend**: React application with TypeScript, Tailwind CSS, and shadcn/ui components

---

## 🛠️ Technologies Used

### Backend
- **Framework**: Fastify 5.0.0
- **Language**: TypeScript 5.8.2
- **LLM Provider**: Google Gemini API
  - SDK: `@google/generative-ai` 0.21.0
  - Supported Models:
    - `gemini-2.5-flash` (stable, default)
    - `gemini-3-flash-preview` (preview)
    - `gemini-3-pro-preview` (preview)
- **Environment Management**: dotenv 16.6.1
- **Storage**: In-memory (no database)

### Frontend
- **Framework**: React 18.3.1
- **Language**: TypeScript
- **Build Tool**: react-scripts 5.0.1
- **Styling**: Tailwind CSS 3.4.17
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: TanStack React Query 5.87.4
- **HTTP Client**: Axios 1.12.2
- **Markdown Rendering**: react-markdown 10.1.0 + remark-gfm 4.0.1
- **Icons**: lucide-react 0.469.0
- **Routing**: react-router-dom 6.26.2

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: Version 18 or higher
- **npm**: Comes with Node.js
- **Google Gemini API Key**: [Get one here](https://aistudio.google.com/)

### Installation Steps

#### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd hiring-test-full-stack-main
```

#### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

#### Step 3: Configure Backend Environment

```bash
# Copy the example environment file
cp env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_gemini_api_key_here
```
#### Step 4: Install Frontend Dependencies

```bash
cd ../web
npm install
```

### Running the Application

You need to run both the backend and frontend simultaneously in separate terminals.

#### Terminal 1 - Backend Server

```bash
cd server
npm start
```

The backend will:
- Compile TypeScript to JavaScript
- Start the Fastify server on `http://localhost:8000`
- Watch for file changes and auto-reload

#### Terminal 2 - Frontend Application

```bash
cd web
npm start
```

The frontend will:
- Start the React development server
- Open automatically in your browser at `http://localhost:3000`
- Hot-reload on code changes

## 🧪 Testing the Application

Here are example prompts to test all the required features:

### Basic Chat Functionality

**Test 1: Simple Conversation**
```
Explain the difference between unit tests and integration tests.
```
- ✅ Should show loading indicator while processing
- ✅ Should display formatted response with markdown rendering
- ✅ Chat should appear in sidebar with auto-generated name

**Test 2: Multi-Chat Management**
1. Click "New Chat" button
2. Send a message in the new chat
3. Switch back to the first chat
4. Verify both chats are preserved
- ✅ New chat appears in sidebar
- ✅ Can switch between chats
- ✅ Each chat maintains its own conversation history

**Test 3: Page Reload Persistence**
1. Create a chat and send a few messages
2. Reload the page
- ✅ All chats still visible in sidebar
- ✅ Same chat is selected as before reload
- ✅ All messages are preserved

### Project Plan Preview Feature

**Test 4: Project Plan Request**
```
I'm setting up a new engineering enablement function for a 50-person product team. Please create a detailed project plan.
```
- ✅ Should display inline project plan preview
- ✅ Workstreams should be expandable/collapsible (A, B, C, D...)
- ✅ Each workstream should show deliverables when expanded
- ✅ Deliverables should have contextual icons


### Model Selection (Bonus Feature)

**Test 6: Model Switching**
1. Select "Gemini 3 Pro (preview)" from the model selector
2. Send a message
3. Switch to "Gemini 2.5 Flash"
4. Send another message
- ✅ Model selector shows current selection
- ✅ Different models can be used in the same chat
- ✅ Model selection persists across page reloads

### Error Handling

**Test 7: Error Scenarios**
1. Stop the backend server
2. Try to send a message
- ✅ Should show user-friendly error message
- ✅ Error should be displayed inline, not crash the app

---

## 📁 Project Structure

### Backend Structure

```
server/
├── src/
│   ├── app.ts                      # Fastify app setup, dotenv config
│   ├── domain/
│   │   ├── chat-store.ts           # In-memory chat storage & business logic
│   │   ├── llm.ts                  # LLM abstraction layer (Gemini implementation)
│   │   ├── project-plan-parser.ts  # Parses LLM responses for project plans
│   │   └── test-users.ts           # Mock user data (existing)
│   ├── routes/
│   │   ├── chat/
│   │   │   └── index.ts            # Chat API endpoints
│   │   ├── user/
│   │   │   └── index.ts           # User endpoint (existing)
│   │   └── root.ts                # Root endpoint (existing)
│   ├── plugins/
│   │   ├── support.ts              # Auth middleware (existing)
│   │   ├── cors.ts                 # CORS configuration (existing)
│   │   └── sensible.ts            # Fastify sensible plugin (existing)
│   └── types/
│       └── google-generative-ai.d.ts  # TypeScript types for Gemini SDK
├── env.example                     # Environment variables template
├── package.json
└── tsconfig.json
```

### Frontend Structure

```
web/
├── src/
│   ├── components/
│   │   ├── chat-input-box.tsx      # Message input component
│   │   ├── chat-sidebar.tsx        # Sidebar with chat list
│   │   ├── message.tsx             # Message rendering (markdown + segments)
│   │   ├── project-plan-preview.tsx # Project plan UI component
│   │   ├── navbar.tsx              # Top navigation (existing)
│   │   └── ui/                     # shadcn/ui components
│   ├── data/
│   │   ├── chat-types.ts           # Shared TypeScript types
│   │   ├── models.ts               # Model configuration
│   │   ├── client.ts               # Axios instance
│   │   └── queries/
│   │       ├── chat.ts             # React Query hooks for chat API
│   │       └── user.ts             # User query (existing)
│   ├── pages/
│   │   └── home-page.tsx           # Main chat page
│   └── lib/
│       ├── utils.ts                # Utility functions
│       └── color-scheme.tsx        # Theme management (existing)
├── package.json
└── tailwind.config.js
```

---

## 🔄 Data Flow & Architecture

```
┌─────────────────┐         HTTP/REST          ┌─────────────────┐
│                 │ ◄────────────────────────► │                 │
│  React Frontend │                             │  Fastify Server │
│   (Port 3000)   │                             │   (Port 8000)   │
│                 │                             │                 │
└─────────────────┘                             └─────────────────┘
                                                         │
                                                         │ API Calls
                                                         ▼
                                                  ┌─────────────────┐
                                                  │  Google Gemini  │
                                                  │      API        │
                                                  └─────────────────┘
```

### Detailed Data Flow

1. **User sends message** → Frontend (`ChatInputBox`)
2. **React Query mutation** → Backend API (`POST /chat/:chatId/messages`)
3. **Backend processes**:
   - Stores user message in memory
   - Builds conversation history
   - Calls Gemini API with system prompt
   - Parses response for project plans
   - Stores assistant response
4. **Response returned** → Frontend updates via React Query
5. **UI renders** → Messages displayed with markdown formatting and inline plan previews

### State Management

- **Backend State**: In-memory JavaScript objects per user (`server/src/domain/chat-store.ts`)
- **Frontend Server State**: React Query cache (automatically synced with backend)
- **Frontend UI State**: React useState for selected chat/model
- **Persistence**: localStorage for selected chat ID and model ID

### Key Architectural Decisions

1. **In-Memory Storage**: Chosen for simplicity (as per requirements). Chats persist across page reloads but reset on backend restart.

2. **LLM Abstraction**: All LLM-specific code isolated in `llm.ts` with a simple interface (`generateChatCompletion`). Makes swapping providers trivial.

3. **Message Segmentation**: Assistant messages split into text and plan segments, allowing plans to appear anywhere in the response.

4. **React Query**: Used for all backend interactions, providing automatic caching, refetching, and optimistic updates.

---

## ✨ Features Implemented

### Core Requirements

#### 1. LLM-Based Chat ✅
- Messages sent to backend and processed by Google Gemini
- Real-time responses with loading indicators
- Markdown rendering for formatted text (headings, bold, lists, code blocks)
- Support for multiple Gemini models (2.5 Flash, 3 Flash Preview, 3 Pro Preview)

#### 2. Multi-Chat Management ✅
- "New Chat" button creates new conversations
- Sidebar displays all chats with auto-generated contextual names
- Easy switching between chats
- Chats persist across page reloads

#### 3. Inline Project Plan Preview ✅
- When LLM returns a project plan, it's parsed and displayed inline
- Expandable/collapsible workstreams (A, B, C, D...)
- Nested deliverables with contextual icons
- Plans can appear anywhere in the message (beginning, middle, or end)
- Matches the reference design with clean, minimalist styling

#### 4. Error Handling ✅
- Graceful error messages for failed API calls
- User-friendly error display in UI
- Fallback behavior when LLM is unavailable
- Specific error messages for different failure scenarios

#### 5. React Query Integration ✅
- All backend interactions use React Query
- Automatic caching and refetching
- Optimistic updates for better UX
- Proper cache invalidation on mutations

#### 6. shadcn/ui Components ✅
- Consistent design system
- Accessible components
- Dark mode support (inherited from existing setup)

### Bonus Features ✅

- **Visual AI Model Selector**: Switch between Gemini models without page reload
- **Model Persistence**: Selected model saved in localStorage

---

## 📚 Feature Documentation

Detailed documentation for each feature is available in the `docs/` folder:

- **[LLM Provider Configuration](docs/LLM-PROVIDER.md)** - How to change the LLM provider and configure API keys
- **[Chat Storage Implementation](docs/CHAT-STORAGE.md)** - How in-memory storage works and how to extend it
- **[Project Plan Preview](docs/PROJECT-PLAN-PREVIEW.md)** - How project plans are parsed and displayed
- **[Multi-Chat Management](docs/MULTI-CHAT.md)** - How chat management and persistence works
- **[Markdown Rendering](docs/MARKDOWN-RENDERING.md)** - How assistant messages are formatted

---

## 🎨 Enhancements Beyond Requirements

Beyond the core requirements, several enhancements were added for better UX and developer experience:

1. **Auto-Naming Chats** - Chats automatically named based on first user message
2. **Markdown Rendering** - Proper formatting for headings, bold, lists, code blocks
3. **Contextual Icons** - Deliverables get appropriate icons based on keywords
4. **Auto-Create Chat** - Automatically creates chat on first send
---

## 🔮 Future Enhancements

While the current implementation meets all requirements, here are potential enhancements for production:

1. **Database Integration** - PostgreSQL/MongoDB for persistent storage
2. **Authentication & Multi-User** - Real authentication with JWT/OAuth
4. **Message Search** - Full-text search across all chats
5. **Mobile Responsiveness** - Responsive design for mobile devices
6. **Export & Sharing** - Export chats as Markdown/PDF
7. **Advanced Project Plans** - Interactive, editable project plans
8. **Performance Optimizations** - Virtual scrolling, lazy loading, code splitting

---

## 💡 Development Approach

This project was developed with an **AI-first mindset** using **Cursor** and **Claude Sonnet 4.5** as development tools, with focus on strategic architecture and design decisions.

### What I Focused On

- Architecture design and system structure
- Strategic technical decisions (LLM abstraction, message segmentation, storage)
- Prompt engineering for structured project plan generation
- Code review and quality assurance

---