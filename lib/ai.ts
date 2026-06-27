/**
 * AI Service - Resume Tailoring Logic
 * Handles NLP operations and AI-powered resume optimization
 */

export interface TailoredResult {
  tailoredResume: string;
  matchScore: number;
  keywords: string[];
  suggestions: string[];
  processingTime: number;
  metrics: {
    originalLength: number;
    tailoredLength: number;
    keywordMatches: number;
    skillGaps: string[];
  };
}

export interface AnalyticsData {
  matchScore: number;
  atsScore: number;
  readabilityScore: number;
  impactScore: number;
  keywordDensity: Record<string, number>;
}

/**
 * Extract keywords from text using NLP-like approach
 */
export function extractKeywords(text: string, limit: number = 15): string[] {
  // Remove common words
  const commonWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'from', 'by', 'as', 'is', 'be', 'was', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those',
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who',
    'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
    'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
    'same', 'so', 'than', 'too', 'very', 'just', 'my', 'your', 'his', 'her'
  ]);

  const words = text
    .toLowerCase()
    .match(/\b[\w]+\b/g) || [];

  const wordFreq: Record<string, number> = {};
  
  words.forEach(word => {
    if (word.length > 3 && !commonWords.has(word)) {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    }
  });

  return Object.entries(wordFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([word]) => word);
}

/**
 * Calculate match score between resume and job description
 */
export function calculateMatchScore(
  resume: string,
  jobDescription: string
): number {
  const resumeKeywords = new Set(extractKeywords(resume, 30));
  const jobKeywords = new Set(extractKeywords(jobDescription, 30));

  let matches = 0;
  jobKeywords.forEach(keyword => {
    if (resumeKeywords.has(keyword)) {
      matches++;
    }
  });

  // Calculate percentage match (0-100)
  const score = Math.round((matches / jobKeywords.size) * 100);
  return Math.min(100, score);
}

/**
 * Identify skill gaps between resume and job description
 */
export function identifySkillGaps(
  resume: string,
  jobDescription: string
): string[] {
  const jobKeywords = extractKeywords(jobDescription, 20);
  const resumeText = resume.toLowerCase();

  return jobKeywords.filter(
    keyword => !resumeText.includes(keyword)
  );
}

/**
 * Calculate ATS (Applicant Tracking System) compatibility score
 */
export function calculateAtsScore(resume: string): number {
  let score = 100;

  // Check for common ATS issues
  if (resume.includes('†') || resume.includes('©')) score -= 10; // Special characters
  if (!/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/.test(resume)) score -= 5; // No email
  if (!/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(resume)) score -= 5; // No phone
  if (!resume.includes('linkedin') && !resume.includes('github')) score -= 5; // No links

  // Check for proper formatting
  const lineCount = resume.split('\n').length;
  if (lineCount < 10) score -= 5; // Too short
  if (lineCount > 100) score -= 5; // Too long

  return Math.max(0, score);
}

/**
 * Generate AI suggestions for resume improvement
 */
export function generateSuggestions(
  resume: string,
  jobDescription: string,
  matchScore: number
): string[] {
  const suggestions: string[] = [];
  const skillGaps = identifySkillGaps(resume, jobDescription);
  const atsScore = calculateAtsScore(resume);

  // Skill-based suggestions
  if (skillGaps.length > 0) {
    suggestions.push(
      `Consider adding these missing keywords: ${skillGaps.slice(0, 3).join(', ')}`
    );
  }

  // ATS suggestions
  if (atsScore < 80) {
    suggestions.push('Format your contact information clearly with email and phone number');
  }

  // Match score suggestions
  if (matchScore < 70) {
    suggestions.push('Use more specific technical terms from the job description');
  }

  if (matchScore < 60) {
    suggestions.push('Highlight relevant projects and achievements that align with requirements');
  }

  // Length suggestions
  const lineCount = resume.split('\n').length;
  if (lineCount < 15) {
    suggestions.push('Expand your experience section with more details and accomplishments');
  }

  // Format suggestions
  if (!resume.includes('•') && !resume.includes('-')) {
    suggestions.push('Use bullet points to make your resume more scannable');
  }

  // Action verb suggestions
  const actionVerbs = ['achieved', 'implemented', 'developed', 'managed', 'led', 'created'];
  const hasActionVerbs = actionVerbs.some(verb => 
    resume.toLowerCase().includes(verb)
  );

  if (!hasActionVerbs) {
    suggestions.push('Start bullet points with strong action verbs like "Developed", "Implemented", "Led"');
  }

  return suggestions.slice(0, 5); // Return top 5 suggestions
}

/**
 * Tailor resume by optimizing content for job description
 */
export function tailorResume(
  resume: string,
  jobDescription: string,
  style: 'modern' | 'traditional' | 'minimalist' = 'modern'
): TailoredResult {
  const startTime = Date.now();
  
  const matchScore = calculateMatchScore(resume, jobDescription);
  const keywords = extractKeywords(jobDescription, 15);
  const suggestions = generateSuggestions(resume, jobDescription, matchScore);
  const skillGaps = identifySkillGaps(resume, jobDescription);

  // Basic tailoring: Reorder content to match job description keywords
  const resumeLines = resume.split('\n');
  const tailoredLines = resumeLines.map(line => {
    // Boost lines that contain job keywords
    const lineScore = keywords.filter(k => 
      line.toLowerCase().includes(k)
    ).length;
    
    return { line, score: lineScore };
  });

  // Sort by keyword relevance
  const reorderedResume = tailoredLines
    .sort((a, b) => b.score - a.score)
    .map(({ line }) => line)
    .join('\n');

  const processingTime = (Date.now() - startTime) / 1000;

  return {
    tailoredResume: reorderedResume,
    matchScore,
    keywords,
    suggestions,
    processingTime,
    metrics: {
      originalLength: resume.length,
      tailoredLength: reorderedResume.length,
      keywordMatches: keywords.filter(k => 
        resume.toLowerCase().includes(k)
      ).length,
      skillGaps
    }
  };
}

/**
 * Analyze resume for detailed metrics
 */
export function analyzeResume(
  resume: string,
  jobDescription: string
): AnalyticsData {
  const matchScore = calculateMatchScore(resume, jobDescription);
  const atsScore = calculateAtsScore(resume);
  
  // Calculate readability score (0-100)
  const avgLineLength = resume.split('\n')
    .reduce((sum, line) => sum + line.length, 0) / resume.split('\n').length;
  const readabilityScore = Math.min(
    100,
    Math.round(100 - Math.abs(avgLineLength - 50) / 2)
  );

  // Calculate impact score based on action verbs and metrics
  const impactKeywords = ['achieved', 'increased', 'improved', 'reduced', 'generated', 'delivered'];
  const impactMatches = impactKeywords.filter(verb =>
    resume.toLowerCase().includes(verb)
  ).length;
  const impactScore = Math.min(100, impactMatches * 15);

  // Calculate keyword density
  const keywords = extractKeywords(jobDescription, 20);
  const keywordDensity: Record<string, number> = {};
  
  keywords.forEach(keyword => {
    const matches = (resume.toLowerCase().match(new RegExp(keyword, 'g')) || []).length;
    keywordDensity[keyword] = matches;
  });

  return {
    matchScore,
    atsScore,
    readabilityScore,
    impactScore,
    keywordDensity
  };
}

/**
 * Generate interview questions based on resume and job description
 */
export function generateInterviewQuestions(
  resume: string,
  jobDescription: string
): string[] {
  const questions: string[] = [];
  const keywords = extractKeywords(jobDescription, 10);

  // Add general questions
  questions.push('Tell us about your most relevant experience for this role.');
  questions.push('What attracts you to this position and our company?');

  // Add keyword-based questions
  keywords.slice(0, 3).forEach(keyword => {
    questions.push(`Can you describe your experience with ${keyword}?`);
  });

  // Add technical questions if relevant
  if (keywords.some(k => ['python', 'javascript', 'java', 'react', 'node'].includes(k))) {
    questions.push('How would you approach learning new technologies relevant to this role?');
  }

  // Add behavioral questions
  questions.push('Describe a time when you overcame a technical challenge.');
  questions.push('How do you stay updated with industry trends and best practices?');

  return questions.slice(0, 8);
}

export default {
  extractKeywords,
  calculateMatchScore,
  identifySkillGaps,
  calculateAtsScore,
  generateSuggestions,
  tailorResume,
  analyzeResume,
  generateInterviewQuestions
};
