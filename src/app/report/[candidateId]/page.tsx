'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface ReferenceResponse {
  id: string
  ratings: Record<string, number>
  strengths: string | null
  concerns: string | null
  would_rehire: string | null
  overall_rating: number
  additional_comments: string | null
  submitted_at: string
}

interface ReferenceRequest {
  id: string
  reference_name: string
  reference_title: string | null
  relationship: string
  reference_responses: ReferenceResponse[]
}

interface Candidate {
  id: string
  name: string
  position: string
  email: string | null
}

const RATING_CATEGORIES = ['leadership', 'communication', 'teamwork', 'reliability', 'technical_skills', 'work_ethic']
const CATEGORY_LABELS: Record<string, string> = {
  leadership: 'Leadership', communication: 'Communication', teamwork: 'Teamwork',
  reliability: 'Reliability', technical_skills: 'Technical Skills', work_ethic: 'Work Ethic',
}

export default function ReportPage() {
  const params = useParams()
  const candidateId = params.candidateId as string
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [requests, setRequests] = useState<ReferenceRequest[]>([])
  const supabase = createClient()

  const loadData = useCallback(async () => {
    const { data: cand } = await supabase.from('candidates').select('*').eq('id', candidateId).single()
    setCandidate(cand)

    const { data: reqs } = await supabase
      .from('reference_requests')
      .select('*, reference_responses(*)')
      .eq('candidate_id', candidateId)
      .eq('status', 'completed')
    setRequests(reqs || [])
  }, [candidateId, supabase])

  useEffect(() => { loadData() }, [loadData])

  const allResponses = requests.flatMap(r => r.reference_responses)

  function getAvg(cat: string): number {
    const vals = allResponses.map(r => r.ratings[cat]).filter(Boolean)
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  }

  function getOverallScore(): number {
    if (allResponses.length === 0) return 0
    let total = 0, count = 0
    allResponses.forEach(resp => {
      RATING_CATEGORIES.forEach(cat => {
        if (resp.ratings[cat]) { total += resp.ratings[cat]; count++ }
      })
      if (resp.would_rehire === 'yes') total += 4
      else if (resp.would_rehire === 'maybe') total += 2
      count++
    })
    return Math.round((total / count / 5) * 100)
  }

  function getRedFlags(): string[] {
    const flags: string[] = []
    requests.forEach(req => {
      req.reference_responses.forEach(resp => {
        RATING_CATEGORIES.forEach(cat => {
          if (resp.ratings[cat] && resp.ratings[cat] <= 2)
            flags.push(`${req.reference_name} rated ${CATEGORY_LABELS[cat]} at ${resp.ratings[cat]}/5`)
        })
        if (resp.would_rehire === 'no')
          flags.push(`${req.reference_name} would NOT rehire`)
      })
    })
    return flags
  }

  const score = getOverallScore()
  const redFlags = getRedFlags()
  const rehireCounts = { yes: 0, maybe: 0, no: 0 }
  allResponses.forEach(r => { if (r.would_rehire) rehireCounts[r.would_rehire as keyof typeof rehireCounts]++ })

  if (!candidate) return <div className="min-h-screen bg-white flex items-center justify-center text-slate-400">Loading report...</div>

  return (
    <div className="min-h-screen bg-white">
      {/* Print header */}
      <div className="max-w-3xl mx-auto px-8 py-8">
        <div className="flex items-center justify-between mb-8 no-print">
          <Link href={`/dashboard/${candidateId}`} className="text-slate-500 hover:text-slate-700">← Back to Candidate</Link>
          <button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
            🖨️ Print Report
          </button>
        </div>

        {/* Report Header */}
        <div className="border-b-2 border-indigo-600 pb-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-sm text-white">RC</div>
            <span className="text-xl font-bold text-slate-800">RefCheck</span>
            <span className="text-slate-400 text-sm ml-auto">Reference Report</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-800">{candidate.name}</h1>
          <p className="text-lg text-slate-500">{candidate.position}</p>
          <p className="text-sm text-slate-400 mt-2">
            {allResponses.length} reference{allResponses.length !== 1 ? 's' : ''} completed · Generated {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Score */}
        <div className="flex items-center gap-8 mb-8">
          <div className={`text-center px-8 py-4 rounded-xl border-2 ${score >= 75 ? 'border-green-500 bg-green-50' : score >= 50 ? 'border-amber-500 bg-amber-50' : 'border-red-500 bg-red-50'}`}>
            <div className={`text-5xl font-bold ${score >= 75 ? 'text-green-600' : score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{score}</div>
            <div className="text-sm text-slate-500 mt-1">Overall Score</div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-green-600 font-medium">👍 Would rehire:</span>
              <span className="font-bold">{rehireCounts.yes}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-amber-600 font-medium">🤔 Maybe:</span>
              <span className="font-bold">{rehireCounts.maybe}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-red-600 font-medium">👎 Would not:</span>
              <span className="font-bold">{rehireCounts.no}</span>
            </div>
          </div>
        </div>

        {/* Red Flags */}
        {redFlags.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <h3 className="text-red-700 font-semibold mb-2">🚩 Red Flags</h3>
            <ul className="space-y-1">
              {redFlags.map((flag, i) => (
                <li key={i} className="text-red-600 text-sm">• {flag}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Ratings Breakdown */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Competency Ratings</h2>
          <div className="space-y-3">
            {RATING_CATEGORIES.map(cat => {
              const avg = getAvg(cat)
              return (
                <div key={cat} className="flex items-center gap-4">
                  <div className="w-36 text-sm font-medium text-slate-600">{CATEGORY_LABELS[cat]}</div>
                  <div className="flex-1 bg-slate-100 rounded-full h-4 overflow-hidden">
                    <div className={`h-full rounded-full ${avg >= 4 ? 'bg-green-500' : avg >= 3 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${(avg / 5) * 100}%` }} />
                  </div>
                  <div className="w-16 text-right text-sm font-bold text-slate-700">{avg.toFixed(1)} / 5</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Individual References */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Individual References</h2>
          <div className="space-y-6">
            {requests.map(req => (
              <div key={req.id} className="border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-slate-800">{req.reference_name}</h3>
                    <p className="text-sm text-slate-500">{req.reference_title && `${req.reference_title} · `}{req.relationship}</p>
                  </div>
                </div>
                {req.reference_responses.map(resp => (
                  <div key={resp.id}>
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {RATING_CATEGORIES.map(cat => (
                        <div key={cat} className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 w-20">{CATEGORY_LABELS[cat]}</span>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(n => (
                              <span key={n} className={`text-xs ${n <= (resp.ratings[cat] || 0)
                                ? resp.ratings[cat] <= 2 ? 'text-red-500' : 'text-amber-400'
                                : 'text-slate-200'}`}>★</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-sm">Overall: {[1,2,3,4,5].map(n => (
                        <span key={n} className={n <= resp.overall_rating ? 'text-amber-400' : 'text-slate-200'}>★</span>
                      ))}</span>
                      <span className={`text-sm font-medium ${resp.would_rehire === 'yes' ? 'text-green-600' : resp.would_rehire === 'maybe' ? 'text-amber-600' : 'text-red-600'}`}>
                        Rehire: {resp.would_rehire}
                      </span>
                    </div>
                    {resp.strengths && (
                      <div className="mb-2">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Strengths</span>
                        <p className="text-sm text-slate-700 mt-1">{resp.strengths}</p>
                      </div>
                    )}
                    {resp.concerns && (
                      <div className="mb-2">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Concerns</span>
                        <p className="text-sm text-slate-700 mt-1">{resp.concerns}</p>
                      </div>
                    )}
                    {resp.additional_comments && (
                      <div>
                        <span className="text-xs font-semibold text-slate-500 uppercase">Additional Comments</span>
                        <p className="text-sm text-slate-700 mt-1">{resp.additional_comments}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
          Generated by RefCheck · {new Date().toLocaleDateString()} · Confidential
        </div>
      </div>
    </div>
  )
}
