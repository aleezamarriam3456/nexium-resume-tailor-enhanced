import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    }
  }
};

const ALLOWED_TYPES = ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export interface UploadResponseBody {
  success: boolean;
  data?: {
    text: string;
    filename: string;
    size: number;
    type: string;
    processingTime: number;
  };
  error?: string;
}

/**
 * Simple text extraction from PDF (basic implementation)
 * For production, use libraries like pdf-parse or pdfjs
 */
async function extractTextFromFile(
  file: File
): Promise<string> {
  try {
    // For text files, return as-is
    if (file.type === 'text/plain') {
      return await file.text();
    }

    // For other formats, return a placeholder message
    // In production, use proper libraries like pdf-parse, docx, etc.
    if (file.type === 'application/pdf') {
      return '[PDF file detected - Please paste the text content or use text format]';
    }

    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return '[DOCX file detected - Please paste the text content or use text format]';
    }

    return '[Unable to process file format - Please use TXT, PDF, or DOCX]';
  } catch (error) {
    throw new Error(`Failed to extract text from file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function POST(req: NextRequest): Promise<NextResponse<UploadResponseBody>> {
  try {
    const startTime = Date.now();
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: 'No file provided'
        },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid file type. Allowed types: ${ALLOWED_TYPES.join(', ')}`
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: `File size exceeds maximum limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`
        },
        { status: 400 }
      );
    }

    // Extract text from file
    const text = await extractTextFromFile(file);
    const processingTime = (Date.now() - startTime) / 1000;

    // Validate extracted content
    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to extract text from file or file is empty'
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          text: text.trim(),
          filename: file.name,
          size: file.size,
          type: file.type,
          processingTime
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error in upload endpoint:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}
