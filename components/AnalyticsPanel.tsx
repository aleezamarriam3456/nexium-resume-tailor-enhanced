'use client'

import React from 'react'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Target,
  AlertTriangle,
  Award
} from 'lucide-react'

export interface Analytics {
  matchScore: number
  atsScore: number
  readabilityScore: number
  impactScore: number
  keywordDensity: Record<string, number>
}

export interface ScoresData {
  overall: number
  matchScore: number
  atsScore: number
  readabilityScore: number
  impactScore: number
}

interface AnalyticsPanelProps {
  analytics: Analytics
  scores: ScoresData
  suggestions: string[]
}

export function AnalyticsPanel({
  analytics,
  scores,
  suggestions
}: AnalyticsPanelProps) {
  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBg = (score: number): string => {
    if (score >= 80) return 'bg-green-50'
    if (score >= 60) return 'bg-yellow-50'
    return 'bg-red-50'
  }

  return (
    <div className="space-y-8">
      {/* Overall Score Card */}
      <Card className="p-8 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Overall Resume Score</h3>
            <p className="text-sm text-slate-600 mt-1">Based on 4 key metrics</p>
          </div>
          <Award className="w-8 h-8 text-blue-600" />
        </div>

        <div className="flex items-center gap-6">
          <div className="flex-shrink-0">
            <div className={`text-6xl font-bold ${getScoreColor(scores.overall)}`}>
              {scores.overall}
            </div>
            <p className="text-sm text-slate-600 mt-2">/100</p>
          </div>

          <div className="flex-grow">
            <Progress value={scores.overall} className="h-3 mb-3" />
            <p className={`text-sm font-semibold ${getScoreColor(scores.overall)}`}>
              {scores.overall >= 80 && '✓ Excellent match for this job'}
              {scores.overall >= 60 && scores.overall < 80 && '◔ Good match, room for improvement'}
              {scores.overall < 60 && '✕ Needs significant improvements'}
            </p>
          </div>
        </div>
      </Card>

      {/* Score Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            label: 'Match Score',
            value: scores.matchScore,
            description: 'How well your resume matches the job',
            icon: Target,
            color: 'text-blue-600'
          },
          {
            label: 'ATS Score',
            value: scores.atsScore,
            description: 'Compatibility with hiring systems',
            icon: CheckCircle2,
            color: 'text-green-600'
          },
          {
            label: 'Readability Score',
            value: scores.readabilityScore,
            description: 'Ease of reading and scanning',
            icon: TrendingUp,
            color: 'text-purple-600'
          },
          {
            label: 'Impact Score',
            value: scores.impactScore,
            description: 'Use of action verbs and metrics',
            icon: Award,
            color: 'text-orange-600'
          }
        ].map((metric, idx) => {
          const Icon = metric.icon
          return (
            <Card key={idx} className={`p-6 ${getScoreBg(metric.value)}`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-slate-800">{metric.label}</h4>
                  <p className="text-xs text-slate-600 mt-1">{metric.description}</p>
                </div>
                <Icon className={`w-5 h-5 ${metric.color}`} />
              </div>

              <div className="space-y-2">
                <div className={`text-2xl font-bold ${getScoreColor(metric.value)}`}>
                  {metric.value}%
                </div>
                <Progress value={metric.value} className="h-2" />
              </div>
            </Card>
          )
        })}
      </div>

      {/* Suggestions */}
      <Card className="p-6 border-2 border-amber-200 bg-amber-50">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-amber-600" />
          <h3 className="text-lg font-semibold text-amber-900">Recommendations</h3>
        </div>

        <ul className="space-y-3">
          {suggestions.map((suggestion, idx) => (
            <li key={idx} className="flex gap-3 text-sm">
              <span className="text-amber-600 font-bold flex-shrink-0">•</span>
              <span className="text-amber-900">{suggestion}</span>
            </li>
          ))}
        </ul>

        {suggestions.length === 0 && (
          <p className="text-amber-800">Great job! Your resume is well optimized.</p>
        )}
      </Card>

      {/* Keyword Density */}
      {Object.keys(analytics.keywordDensity).length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Top Keywords Found
          </h3>

          <div className="space-y-3">
            {Object.entries(analytics.keywordDensity)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 10)
              .map(([keyword, count], idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-700">{keyword}</span>
                    {count > 3 && <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">High</span>}
                    {count === 2 && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Medium</span>}
                    {count === 1 && <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Low</span>}
                  </div>
                  <span className="text-xs text-slate-600">{count}x</span>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  )
}

export default AnalyticsPanel
