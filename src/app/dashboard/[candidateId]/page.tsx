'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams } from 'next/navigation'

interface ReferenceRequest {
  id: string
  token: string
  reference_name: string
  reference_email: string | null
  reference_title: string | null
  relationship: string
  status: string
  completed_at: string | null
  reference_responses?: ReferenceResponse[]
}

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

interface Candidate {
  id: string
  name: string
  position: string
  email: string | null
  status: string
}

const RATING_CATEGORIES = ['leadership', 'communication', 'teamwork', 'reliability', 'technical_skills', 'work_ethic']
const CATEGORY_LABELS: Record<string, string> = {
  leadership: 'Leadership',
  communication: 'Communication',
  teamwork: 'Teamwork',
  reliability: 'Reliability',
  technical_skills: 'Technical Skills',
  work_ethic: 'Work Ethic',
}

export default function CandidateDetailPage() {
  const params = useParams()
  const candidateId = params.candidateId as string
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [requests, setRequests] = useState<ReferenceRequest[]>([])
  const [showForm, setShowForm] = useState(false)
  const [refName, setRefName] = useState('')
  const [refEmail, setRefEmail] = useState('')
  const [refTitle, setRefTitle] = useState('')
  const [relationship, setRelationship] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const supabase = createClient()

  const loadData = useCallback(async () => {
    const { data: cand } = await supabase
      .from('candidates')
      .select('*')
      .eq('id', candidateId)
      .single()
    setCandidate(cand)

    const { data: reqs } = await supabase
      .from('reference_requests')
      .select('*, reference_responses(*)')
      .eq('candidate_id', candidateId)
      .order('sent_at', { ascending: true })
    setRequests(reqs || [])
  }, [candidateId, supabase])

  useEffect(() => { loadData() }, [loadData])

  async function addReference(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('reference_requests').insert({
      candidate_id: candidateId,
      reference_name: refName,
      reference_email: refEmail || null,
      reference_title: refTitle || null,
      relationship,
    })
    setRefName(''); setRefEmail(''); setRefTitle(''); setRelationship('')
    setShowForm(false)
    loadData()
  }

  function copyLink(token: string) {
    const url = `${window.location.origin}/ref/${token}`
    navigator.clipboard.writeText(url)
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  function computeScore(): number {
    const completedResponses = requests.flatMap(r => r.reference_responses || [])
    if (completedResponses.length === 0) return 0

    let totalRating = 0
    let ratingCount = 0

    completedResponses.forEach(resp => {
      RATING_CATEGORIES.forEach(cat => {
        if (resp.ratings[cat]) {
          totalRating += resp.ratings[cat]
          ratingCount++
        }
      })
      // Weight would_rehire
      if (resp.would_rehire === 'yes') totalRating += 4
      else if (resp.would_rehire === 'maybe') totalRating += 2
      ratingCount += 1 // for would_rehire
    })

    const avgRating = totalRating / ratingCount
    return Math.round((avgRating / 5) * 100)
  }

  function getRedFlags(): string[] {
    const flags: string[] = []
    const completedResponses = requests.flatMap(r => ({
      ...r,
      responses: r.reference_responses || []
    }))

    completedResponses.forEach(req => {
      req.responses.forEach(resp => {
        RATING_CATEGORIES.forEach(cat => {
          if (resp.ratings[cat] && resp.ratings[cat] <= 2) {
            flags.push(`${req.reference_name} rated ${CATEGORY_LABELS[cat]} at ${resp.ratings[cat]}/5`)
          }
        })
        if (resp.would_rehire === 'no') {
          flags.push(`${req.reference_name} would NOT rehire this candidate`)
        }
      })
    })

    return flags
  }

  const score = computeScore()
  const redFlags = getRedFlags()
  const completedCount = requests.filter(r => r.status === 'completed').length

  if (!candidate) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-slate-800 px-6 py-4 no-print">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-slate-400 hover:text-white transition">← Back</Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-sm">RC</div>
              <span className="text-xl font-bold">RefCheck</span>
            </Link>
          </div>
          <Link href={`/report/${candidateId}`} className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition">
            📄 View Report
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Candidate Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">{candidate.name}</h1>
            <p className="text-slate-400 text-lg">{candidate.position}</p>
          </div>
          {completedCount > 0 && (
            <div className={`text-center px-6 py-3 rounded-xl ${score >= 75 ? 'bg-green-500/10 border border-green-500/30' : score >= 50 ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
              <div className={`text-3xl font-bold ${score >= 75 ? 'text-green-400' : score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{score}</div>
              <div className="text-xs text-slate-400">Score / 100</div>
            </div>
          )}
        </div>

        {/* Red Flags */}
        {redFlags.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
            <h3 className="text-red-400 font-semibold mb-2">🚩 Red Flags Detected</h3>
            <ul className="space-y-1">
              {redFlags.map((flag, i) => (
                <li key={i} className="text-red-300 text-sm">• {flag}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Aggregate Ratings */}
        {completedCount > 0 && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">Aggregated Ratings</h2>
            <div className="space-y-3">
              {RATING_CATEGORIES.map(cat => {
                const allRatings = requests.flatMap(r => (r.reference_responses || []).map(resp => resp.ratings[cat]).filter(Boolean))
                const avg = allRatings.length > 0 ? allRatings.reduce((a, b) => a + b, 0) / allRatings.length : 0
                return (
                  <div key={cat} className="flex items-center gap-4">
                    <div className="w-36 text-sm text-slate-300">{CATEGORY_LABELS[cat]}</div>
                    <div className="flex-1 bg-slate-800 rounded-full h-3 overflow-hidden">
                      <div className={`h-full rounded-full ${avg >= 4 ? 'bg-green-500' : avg >= 3 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${(avg / 5) * 100}%` }} />
                    </div>
                    <div className="w-12 text-right text-sm font-medium">{avg.toFixed(1)}/5</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* References */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">References ({requests.length})</h2>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-sm font-medium transition no-print">
            + Add Reference
          </button>
        </div>

        {showForm && (
          <form onSubmit={addReference} className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-4 space-y-4 no-print">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Name *</label>
                <input value={refName} onChange={e => setRefName(e.target.value)} required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="John Smith" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                <input type="email" value={refEmail} onChange={e => setRefEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="john@company.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                <input value={refTitle} onChange={e => setRefTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Engineering Manager" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Relationship *</label>
                <select value={relationship} onChange={e => setRelationship(e.target.value)} required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select...</option>
                  <option value="Direct Manager">Direct Manager</option>
                  <option value="Senior Colleague">Senior Colleague</option>
                  <option value="Peer">Peer</option>
                  <option value="Direct Report">Direct Report</option>
                  <option value="Client">Client</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-medium transition">
                Add Reference
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white transition">Cancel</button>
            </div>
          </form>
        )}

        {requests.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/30 border border-slate-800 rounded-xl">
            <div className="text-3xl mb-3">🔗</div>
            <p className="text-slate-400">Add references and share the form link with them.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map(req => (
              <div key={req.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{req.reference_name}</h3>
                    <p className="text-sm text-slate-400">
                      {req.reference_title && `${req.reference_title} · `}{req.relationship}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${req.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {req.status === 'completed' ? '✓ Completed' : '⏳ Pending'}
                    </span>
                    <button onClick={() => copyLink(req.token)}
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg text-sm transition no-print">
                      {copied === req.token ? '✓ Copied!' : '📋 Copy Link'}
                    </button>
                  </div>
                </div>

                {/* Show response summary if completed */}
                {req.reference_responses && req.reference_responses.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    {req.reference_responses.map(resp => (
                      <div key={resp.id}>
                        <div className="flex items-center gap-4 mb-2">
                          <div className="flex gap-1">
                            {[1,2,3,4,5].map(n => (
                              <span key={n} className={n <= resp.overall_rating ? 'text-amber-400' : 'text-slate-700'}>★</span>
                            ))}
                          </div>
                          <span className={`text-sm font-medium ${resp.would_rehire === 'yes' ? 'text-green-400' : resp.would_rehire === 'maybe' ? 'text-amber-400' : 'text-red-400'}`}>
                            Would rehire: {resp.would_rehire}
                          </span>
                        </div>
                        {resp.strengths && <p className="text-sm text-slate-300 mb-1"><span className="text-slate-500">Strengths:</span> {resp.strengths}</p>}
                        {resp.concerns && <p className="text-sm text-slate-300"><span className="text-slate-500">Concerns:</span> {resp.concerns}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
