import { NextRequest, NextResponse } from 'next/server';
import {
  tailorResume,
  analyzeResume,
  generateInterviewQuestions,
  TailoredResult,
  AnalyticsData
} from '@/lib/ai';

export const runtime = 'nodejs';
export const maxDuration = 60;

export interface TailorRequestBody {
  resume: string;
  jobDescription: string;
  format?: 'detailed' | 'concise' | 'keyword-focused';
  style?: 'modern' | 'traditional' | 'minimalist';
  includeAnalytics?: boolean;
  includeQuestions?: boolean;
}

export interface TailorResponseBody {
  success: boolean;
  data?: {
    tailoredResume: string;
    matchScore: number;
    keywords: string[];
    suggestions: string[];
    processingTime: number;
    metrics?: any;
    analytics?: AnalyticsData;
    interviewQuestions?: string[];
  };
  error?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse<TailorResponseBody>> {
  try {
    // Parse request body
    const body = await req.json() as TailorRequestBody;

    // Validate required fields
    if (!body.resume || !body.jobDescription) {
      return NextResponse.json(
        {
          success: false,
          error: 'Resume and job description are required'
        },
        { status: 400 }
      );
    }

    // Validate input length
    if (body.resume.length > 50000 || body.jobDescription.length > 10000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Input text exceeds maximum length'
        },
        { status: 400 }
      );
    }

    // Tailor resume
    const tailoredResult: TailoredResult = tailorResume(
      body.resume,
      body.jobDescription,
      body.style || 'modern'
    );

    // Prepare response
    const responseData: TailorResponseBody['data'] = {
      tailoredResume: tailoredResult.tailoredResume,
      matchScore: tailoredResult.matchScore,
      keywords: tailoredResult.keywords,
      suggestions: tailoredResult.suggestions,
      processingTime: tailoredResult.processingTime,
      metrics: tailoredResult.metrics
    };

    // Include analytics if requested
    if (body.includeAnalytics) {
      const analytics = analyzeResume(body.resume, body.jobDescription);
      responseData.analytics = analytics;
    }

    // Include interview questions if requested
    if (body.includeQuestions) {
      const questions = generateInterviewQuestions(body.resume, body.jobDescription);
      responseData.interviewQuestions = questions;
    }

    return NextResponse.json(
      {
        success: true,
        data: responseData
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in tailor-resume endpoint:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}
