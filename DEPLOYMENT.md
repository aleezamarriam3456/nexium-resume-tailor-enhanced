# ResumeCraft AI - Implementation & Deployment Guide

This guide covers detailed implementation steps, architecture, and deployment strategies for ResumeCraft AI.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Core Features Implementation](#core-features-implementation)
3. [API Integration](#api-integration)
4. [Database Setup](#database-setup)
5. [Authentication](#authentication)
6. [Deployment](#deployment)
7. [Performance Optimization](#performance-optimization)
8. [Monitoring & Analytics](#monitoring--analytics)

---

## Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Client (Browser)                      │
│  - React 19 Components                                  │
│  - Tailwind CSS Styling                                 │
│  - Framer Motion Animations                             │
└────────────────────┬────────────────────────────────────┘
                     │ (HTTPS)
┌────────────────────▼────────────────────────────────────┐
│              Next.js Frontend/Backend                    │
│  - App Router (Route Groups)                            │
│  - Server Components                                    │
│  - API Routes (tRPC/REST)                              │
└────────────────────┬────────────────────────────────────┘
                     │
    ┌────────────────┼────────────────┐
    │                │                │
┌───▼────┐    ┌─────▼─────┐    ┌────▼──────┐
│ MongoDB │    │   S3      │    │  OpenAI   │
│ (Data) │    │ (Files)   │    │   API     │
└────────┘    └───────────┘    └───────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **UI** | React 19, TypeScript | Interactive components |
| **Styling** | Tailwind CSS 4 | Responsive design |
| **Animation** | Framer Motion | Smooth transitions |
| **Forms** | React Hook Form | Form management |
| **Validation** | Zod | Type-safe validation |
| **Charts** | Recharts | Data visualization |
| **Framework** | Next.js 15 | Full-stack framework |
| **API** | REST Routes | Backend endpoints |
| **Database** | MongoDB | Data persistence |
| **Storage** | AWS S3 | File management |
| **NLP** | Custom algorithms | Text analysis |

---

## Core Features Implementation

### 1. Resume Tailoring Engine

**Location:** `/lib/ai.ts`

The core algorithm analyzes resumes and job descriptions using NLP techniques:

```typescript
// Key Functions:
- extractKeywords()      // Extract important terms
- calculateMatchScore()  // Compare resume vs job
- identifySkillGaps()    // Find missing skills
- tailorResume()         // Optimize resume content
- analyzeResume()        // Generate metrics
```

**Implementation Details:**
- Keyword extraction using frequency analysis
- Match score calculation (0-100)
- Skill gap identification
- Suggestion generation

### 2. API Endpoints

**Resume Tailoring Endpoint**
```
POST /api/tailor-resume
Content-Type: application/json

{
  "resume": "...",
  "jobDescription": "...",
  "format": "detailed",
  "style": "modern",
  "includeAnalytics": true,
  "includeQuestions": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "tailoredResume": "...",
    "matchScore": 92,
    "keywords": ["..."],
    "suggestions": ["..."],
    "analytics": {...},
    "interviewQuestions": ["..."]
  }
}
```

**Analytics Endpoint**
```
POST /api/analytics
```

Returns detailed metrics:
- Match score (job relevance)
- ATS score (applicant tracking compatibility)
- Readability score
- Impact score (action verbs usage)
- Keyword density analysis

### 3. File Upload System

**Supported Formats:**
- Text (.txt)
- PDF (.pdf) - requires pdf-parse
- Word (.docx) - requires docx parser

**Implementation:** `/app/api/upload/route.ts`

**To enable PDF/DOCX parsing (production):**

```bash
npm install pdf-parse docx
```

Update `lib/ai.ts` with proper parsers:
```typescript
import * as pdfjsLib from 'pdfjs-dist'
import { parseDocument } from 'docx'

async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const pdf = await pdfjsLib.getDocument(buffer)
  let text = ''
  for (let i = 0; i < pdf.numPages; i++) {
    const page = await pdf.getPage(i + 1)
    const content = await page.getTextContent()
    text += content.items.map(item => item.str).join('')
  }
  return text
}
```

---

## API Integration

### OpenAI Integration (Optional - for advanced features)

Add to your implementation for AI-generated suggestions:

```typescript
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

async function generateAdvancedSuggestions(resume: string, jobDesc: string) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are a professional resume coach.'
      },
      {
        role: 'user',
        content: `Analyze this resume against the job description and provide tailoring suggestions.
        
Resume:
${resume}

Job Description:
${jobDesc}`
      }
    ],
    max_tokens: 500
  })
  
  return response.choices[0].message.content
}
```

---

## Database Setup

### MongoDB Connection

**1. Cloud MongoDB Atlas (Recommended)**

```bash
# Connection string format
mongodb+srv://username:password@cluster.mongodb.net/resume-tailor?retryWrites=true&w=majority
```

**2. Schema Design**

```typescript
// User Collection
{
  _id: ObjectId,
  email: string,
  passwordHash: string,
  createdAt: Date,
  updatedAt: Date
}

// Resume Collection
{
  _id: ObjectId,
  userId: ObjectId,
  original: string,
  title: string,
  createdAt: Date,
  updatedAt: Date
}

// Tailoring Session Collection
{
  _id: ObjectId,
  userId: ObjectId,
  resumeId: ObjectId,
  jobDescription: string,
  tailoredResume: string,
  matchScore: number,
  atsScore: number,
  createdAt: Date
}
```

**3. Connect MongoDB in API Routes**

```typescript
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI!)

export async function getDatabase() {
  if (!client.isConnected()) {
    await client.connect()
  }
  return client.db('resume-tailor')
}
```

---

## Authentication

### Email OTP Authentication

**Implementation Steps:**

1. **Install Email Service:**
```bash
npm install nodemailer
```

2. **Create Auth Routes:**
```typescript
// app/api/auth/send-otp/route.ts
import nodemailer from 'nodemailer'

export async function POST(req: Request) {
  const { email } = await req.json()
  
  const otp = Math.random().toString().slice(2, 8)
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  })
  
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'ResumeCraft AI - Your OTP',
    html: `<h1>Your OTP: <strong>${otp}</strong></h1>`
  })
  
  // Store OTP in cache or database with expiry
  return Response.json({ success: true })
}
```

3. **Verify OTP:**
```typescript
// app/api/auth/verify-otp/route.ts
export async function POST(req: Request) {
  const { email, otp } = await req.json()
  
  // Verify OTP from cache/database
  // Create session
  // Return session token
}
```

---

## Deployment

### Option 1: Vercel (Recommended)

**Easiest deployment for Next.js:**

```bash
npm install -g vercel
vercel
```

**Configuration (vercel.json):**
```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "env": {
    "MONGODB_URI": "@mongodb_uri",
    "OPENAI_API_KEY": "@openai_api_key"
  }
}
```

### Option 2: Docker + AWS EC2

**Build Docker image:**
```bash
docker build -t resume-tailor:latest .
docker run -p 3000:3000 \
  -e MONGODB_URI=$MONGODB_URI \
  -e OPENAI_API_KEY=$OPENAI_API_KEY \
  resume-tailor:latest
```

**Push to ECR and deploy:**
```bash
# Get AWS login
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Tag and push
docker tag resume-tailor:latest $AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/resume-tailor:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/resume-tailor:latest
```

### Option 3: Railway, Render, or Heroku

**Railway:**
```bash
railway login
railway init
railway up
```

**Environment variables need to be set in platform dashboard.**

---

## Performance Optimization

### 1. Image Optimization

```typescript
import Image from 'next/image'

<Image
  src="/logo.png"
  alt="Logo"
  width={200}
  height={200}
  priority
/>
```

### 2. Code Splitting

```typescript
// Lazy load heavy components
const AnalyticsPanel = dynamic(() => import('@/components/AnalyticsPanel'), {
  loading: () => <LoadingSpinner />,
  ssr: false
})
```

### 3. API Route Optimization

```typescript
// Use streaming for large responses
export async function GET() {
  const stream = new ReadableStream({
    async start(controller) {
      // Stream data
      controller.close()
    }
  })
  
  return new Response(stream)
}
```

### 4. Caching Strategy

```typescript
// Revalidate data at specific times
export const revalidate = 3600 // 1 hour

// Cache GET requests
response.headers.set('Cache-Control', 'public, s-maxage=3600')
```

### 5. Database Query Optimization

```typescript
// Use indexes
db.collection('resumes').createIndex({ userId: 1, createdAt: -1 })

// Limit fields returned
db.collection('resumes').find({}, { projection: { tailoredResume: 0 } })
```

---

## Monitoring & Analytics

### 1. Error Tracking (Sentry)

```bash
npm install @sentry/nextjs
```

```typescript
// next.config.ts
import { withSentryConfig } from '@sentry/nextjs'

export default withSentryConfig(nextConfig, {
  org: 'your-org',
  project: 'resume-tailor',
  authToken: process.env.SENTRY_AUTH_TOKEN
})
```

### 2. Analytics (Google Analytics)

```typescript
// lib/ga.ts
export function trackEvent(eventName: string, params: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params)
  }
}
```

### 3. Performance Monitoring

```bash
npm install @sentry/profiling-node
```

### 4. Logging

```typescript
import winston from 'winston'

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console()
  ]
})

logger.info('Resume tailored', { matchScore: 92, userId })
```

---

## Security Best Practices

1. **Rate Limiting**
```typescript
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
})
```

2. **Input Validation**
```typescript
import { z } from 'zod'

const schema = z.object({
  resume: z.string().max(50000),
  jobDescription: z.string().max(10000)
})

const validated = schema.parse(data)
```

3. **Environment Variables**
- Never commit `.env.local`
- Use `.env.example` for documentation
- Rotate API keys regularly

4. **CORS Configuration**
```typescript
const cors = require('cors')

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(','),
  credentials: true
}))
```

---

## Continuous Integration

Use the provided GitHub Actions workflow in `.github/workflows/ci-cd.yml`:

- Runs linting on PR
- Runs tests
- Builds application
- Deploys to Vercel (on main branch)

---

## Next Steps

1. ✅ Set up environment variables
2. ✅ Configure database
3. ✅ Implement authentication
4. ✅ Add file upload handlers
5. ✅ Deploy to production
6. ✅ Set up monitoring
7. ✅ Optimize performance
8. ✅ Plan marketing

---

For support: dev@resumecraft.ai
