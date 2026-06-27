import { NextRequest, NextResponse } from 'next/server';
import {
  analyzeResume,
  generateSuggestions,
  AnalyticsData
} from '@/lib/ai';

export const runtime = 'nodejs';

export interface AnalyticsRequestBody {
  resume: string;
  jobDescription: string;
}

export interface AnalyticsResponseBody {
  success: boolean;
  data?: {
    analytics: AnalyticsData;
    suggestions: string[];
    scores: {
      overall: number;
      matchScore: number;
      atsScore: number;
      readabilityScore: number;
      impactScore: number;
    };
  };
  error?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse<AnalyticsResponseBody>> {
  try {
    const body = await req.json() as AnalyticsRequestBody;

    if (!body.resume || !body.jobDescription) {
      return NextResponse.json(
        {
          success: false,
          error: 'Resume and job description are required'
        },
        { status: 400 }
      );
    }

    const analytics = analyzeResume(body.resume, body.jobDescription);
    const suggestions = generateSuggestions(body.resume, body.jobDescription, analytics.matchScore);

    // Calculate overall score (weighted average)
    const overallScore = Math.round(
      (analytics.matchScore * 0.4 +
       analytics.atsScore * 0.3 +
       analytics.readabilityScore * 0.15 +
       analytics.impactScore * 0.15)
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          analytics,
          suggestions,
          scores: {
            overall: overallScore,
            matchScore: analytics.matchScore,
            atsScore: analytics.atsScore,
            readabilityScore: analytics.readabilityScore,
            impactScore: analytics.impactScore
          }
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in analytics endpoint:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
