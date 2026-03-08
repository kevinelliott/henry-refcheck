'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import Link from 'next/link'

const RATING_CATEGORIES = [
  { key: 'leadership', label: 'Leadership', desc: 'Ability to guide, motivate, and take initiative' },
  { key: 'communication', label: 'Communication', desc: 'Clarity, listening, and professional interactions' },
  { key: 'teamwork', label: 'Teamwork', desc: 'Collaboration, cooperation, and team dynamics' },
  { key: 'reliability', label: 'Reliability', desc: 'Consistency, punctuality, and follow-through' },
  { key: 'technical_skills', label: 'Technical Skills', desc: 'Competency and expertise in their role' },
  { key: 'work_ethic', label: 'Work Ethic', desc: 'Dedication, effort, and professionalism' },
]

interface RequestData {
  id: string
  reference_name: string
  candidate_id: string
  candidates: { name: string; position: string }
}

export default function ReferenceFormPage() {
  const params = useParams()
  const token = params.token as string
  const [request, setRequest] = useState<RequestData | null>(null)
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [strengths, setStrengths] = useState('')
  const [concerns, setConcerns] = useState('')
  const [wouldRehire, setWouldRehire] = useState('')
  const [overallRating, setOverallRating] = useState(0)
  const [additionalComments, setAdditionalComments] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [alreadyDone, setAlreadyDone] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: req } = await supabase
        .from('reference_requests')
        .select('id, reference_name, candidate_id, status, candidates(name, position)')
        .eq('token', token)
        .single()

      if (!req) { setNotFound(true); return }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((req as any).status === 'completed') { setAlreadyDone(true) }
      setRequest(req as unknown as RequestData)
    }
    load()
  }, [token, supabase])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!request || submitting) return
    setSubmitting(true)

    // Insert response
    await supabase.from('reference_responses').insert({
      request_id: request.id,
      ratings,
      strengths: strengths || null,
      concerns: concerns || null,
      would_rehire: wouldRehire || null,
      overall_rating: overallRating,
      additional_comments: additionalComments || null,
    })

    // Mark request as completed
    await supabase.from('reference_requests')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', request.id)

    setSubmitted(true)
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Reference Not Found</h1>
          <p className="text-slate-500">This link may be expired or invalid.</p>
        </div>
      </div>
    )
  }

  if (alreadyDone) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-4xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Already Submitted</h1>
          <p className="text-slate-500">This reference has already been completed. Thank you!</p>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-5xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Thank You!</h1>
          <p className="text-slate-500 mb-6">
            Your reference for <span className="font-medium text-slate-700">{request?.candidates.name}</span> has been submitted. 
            Your feedback is confidential and will help make a great hiring decision.
          </p>
          <div className="text-xs text-slate-400 mt-8">
            Powered by <Link href="/" className="text-indigo-600 hover:text-indigo-700 font-medium">RefCheck</Link>
          </div>
        </div>
      </div>
    )
  }

  if (!request) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-400">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-sm text-white">RC</div>
            <span className="text-xl font-bold text-slate-800">RefCheck</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">Reference Check</h1>
          <p className="text-slate-500">
            for <span className="font-medium text-slate-700">{request.candidates.name}</span> — {request.candidates.position}
          </p>
          <p className="text-sm text-slate-400 mt-2">
            Hi {request.reference_name}, please take 3-5 minutes to provide your honest feedback. All responses are confidential.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating Categories */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">Rate the Candidate</h2>
            {RATING_CATEGORIES.map(cat => (
              <div key={cat.key}>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-slate-700">{cat.label}</label>
                  <span className="text-sm text-slate-400">{ratings[cat.key] ? `${ratings[cat.key]}/5` : 'Not rated'}</span>
                </div>
                <p className="text-xs text-slate-400 mb-2">{cat.desc}</p>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(n => (
                    <button key={n} type="button" onClick={() => setRatings(prev => ({...prev, [cat.key]: n}))}
                      className={`w-10 h-10 rounded-lg font-medium transition ${ratings[cat.key] === n
                        ? 'bg-indigo-600 text-white'
                        : ratings[cat.key] && ratings[cat.key] >= n
                          ? 'bg-indigo-100 text-indigo-600'
                          : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Qualitative */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800">Your Assessment</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Key Strengths</label>
              <textarea value={strengths} onChange={e => setStrengths(e.target.value)} rows={3}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="What does this person do exceptionally well?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Areas of Concern</label>
              <textarea value={concerns} onChange={e => setConcerns(e.target.value)} rows={3}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Any areas where they could improve?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Would you rehire this person?</label>
              <div className="flex gap-3">
                {['yes', 'maybe', 'no'].map(val => (
                  <button key={val} type="button" onClick={() => setWouldRehire(val)}
                    className={`px-6 py-2 rounded-lg font-medium capitalize transition ${wouldRehire === val
                      ? val === 'yes' ? 'bg-green-600 text-white' : val === 'maybe' ? 'bg-amber-500 text-white' : 'bg-red-600 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                    {val === 'yes' ? '👍 Yes' : val === 'maybe' ? '🤔 Maybe' : '👎 No'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Overall Rating</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} type="button" onClick={() => setOverallRating(n)}
                    className="text-3xl transition hover:scale-110">
                    <span className={n <= overallRating ? 'text-amber-400' : 'text-slate-300'}>★</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Additional Comments</label>
              <textarea value={additionalComments} onChange={e => setAdditionalComments(e.target.value)} rows={3}
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Anything else you'd like to share?" />
            </div>
          </div>

          <button type="submit" disabled={submitting || overallRating === 0 || !wouldRehire || Object.keys(ratings).length < 6}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold text-lg transition">
            {submitting ? 'Submitting...' : 'Submit Reference'}
          </button>

          <p className="text-center text-xs text-slate-400">
            Your response is confidential. Powered by <Link href="/" className="text-indigo-600 hover:text-indigo-700 font-medium">RefCheck</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
