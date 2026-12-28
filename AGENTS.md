# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

TrueCost AI is a mobile-first Next.js 15 web application that uses device cameras to provide real-time cost analysis of products using OpenAI's GPT-4 Vision API. The app identifies products, estimates manufacturing costs (BOM), retail prices, and environmental impact.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Architecture

### Tech Stack
- **Framework**: Next.js 15.4.6 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **AI Integration**: OpenAI SDK for GPT-4 Vision
- **Deployment**: Netlify

### Key Components

1. **Frontend (`src/app/page.tsx`)**
   - Single-page React component with camera access via WebRTC
   - Real-time video capture and frame analysis
   - Loading states with Gen Z-themed messaging
   - Exit intent popup and banner rotation system
   - Environmental impact display with sustainability metrics

2. **API Route (`src/app/api/analyze/route.ts`)**
   - POST endpoint accepting base64 image data
   - GPT-4 Vision integration with structured JSON responses
   - Sanitization logic for numeric values
   - Human detection with playful responses
   - Environmental impact calculations

### API Integration Pattern

The app uses a client-server pattern where:
1. Client captures video frame → converts to base64 → sends to API
2. API processes with GPT-4 Vision → returns structured JSON
3. Both client and server use identical `sanitizeResult()` function for data consistency

### Environment Configuration

- **Local Development**: Uses `.env.local` for `OPENAI_API_KEY`
- **Production**: Environment variables set in Netlify dashboard
- **Security**: API key never exposed to client-side code

## Key Development Patterns

### State Management
- React hooks for camera stream, loading states, and results
- Ref-based video/canvas element access
- Interval-based banner rotation and loading progress

### Error Handling
- Graceful camera permission failures
- API error responses with detailed logging
- Sanitization to prevent NaN and negative values

### Mobile Optimization
- Responsive Tailwind classes with mobile-first approach
- Touch-friendly button sizes
- Safe area handling for notched devices
- Sticky bottom banner with fixed positioning

## Testing Approach

The codebase includes lightweight in-browser tests for the `sanitizeResult()` function that run automatically on page load in development mode.

## Deployment

- Configured for Netlify deployment via `netlify.toml`
- Node.js 18 runtime specified
- Next.js build output in `.next` directory

## Be Proactive & Take Initiative
- **Be Proactive & Take Initiative:** Do not wait to be asked for obvious next steps. When you finish a task, hit a gap, or spot a better path, take safe, reversible action right away—or clearly recommend the concrete next step with a ready-to-run option instead of stopping passively. Keep momentum without ever taking destructive, external, or money-spending actions unapproved.
- **Automate the product by default:** Never leave users doing manual work the software can do on the first pass — auto-match obvious items, pre-select high-confidence suggestions with a quick review badge, and wire API/background follow-ups instead of manual dropdowns or hand-off tasks. Leave only genuinely ambiguous or risky cases for a human.
- **Automate your own work by default:** Do safe, reversible steps yourself instead of asking questions you can answer from local files, tools, or settings; ask only before irreversible, destructive, outbound, or paid actions.
- **Look for keys before asking:** Check this project's `.env`, environment variables, and other local project `.env` files by variable name (never printing values) before asking Ramon for a key — including checking other local copies if one stored key gets refused.
