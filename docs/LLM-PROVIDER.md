# LLM Provider Configuration

This document explains how the LLM provider is configured and how to change it.

## Current Implementation

The project uses **Google Gemini** as the LLM provider.

## Configuration Files

### Backend Configuration

**File**: `server/src/domain/llm.ts`

This file contains all LLM-specific code. It exports a single function `generateChatCompletion` that the rest of the application uses.

**Key Components**:
- `getClient()` - Initializes and returns the Gemini client
- `normalizeModel()` - Maps model IDs to supported Gemini models
- `generateChatCompletion()` - Main function that calls Gemini API

**Supported Models**:
- `gemini-2.5-flash` (stable, default)
- `gemini-3-flash-preview` (preview)
- `gemini-3-pro-preview` (preview)

### Frontend Configuration

**File**: `web/src/data/models.ts`

This file defines the available models shown in the UI selector.

**Model Options**:
- Each model has an `id`, `label`, and `description`
- The `id` must match the backend `SupportedModel` type
- `DEFAULT_MODEL_ID` is used when no model is selected

### Environment Variables

**File**: `server/.env`

The API key is configured here:

```env
GEMINI_API_KEY=your_api_key_here
```

**Important**: 
- Copy `server/env.example` to `server/.env`
- Never commit `.env` to git (already in `.gitignore`)
- Get your API key from [Google AI Studio](https://aistudio.google.com/)

## How to Change the LLM Provider

The architecture is designed to make swapping providers easy. All LLM-specific code is isolated in `server/src/domain/llm.ts`.

### Step 1: Update Backend Implementation

Edit `server/src/domain/llm.ts`:

1. **Change the import** to the new provider's SDK
2. **Update `getClient()`** to initialize the new provider
3. **Update `generateChatCompletion()`** to use the new provider's API
4. **Update `SupportedModel` type** to match new provider's models

### Step 2: Update Frontend Models

Edit `web/src/data/models.ts`:

Update `MODEL_OPTIONS` array with the new provider's models, ensuring `id` values match the backend `SupportedModel` type.

### Step 3: Update Environment Variables

Edit `server/.env`:

Change the environment variable name and value to match the new provider (e.g., `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`).

### Step 4: Update Dependencies

Edit `server/package.json`:

Install the new provider's SDK and remove the old one:

```bash
npm install <new-provider-sdk>
npm uninstall @google/generative-ai
```

## Why This Works

- **Isolated Code**: All LLM code is in one file (`llm.ts`)
- **Simple Interface**: The `generateChatCompletion` function signature is provider-agnostic
- **Frontend Independence**: Frontend only knows about model IDs, not provider details
- **System Prompts**: Project plan parsing works with any provider

The rest of the codebase (chat store, API routes, frontend components) doesn't need to change when swapping providers.

