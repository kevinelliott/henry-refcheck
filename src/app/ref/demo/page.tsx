'use client'

import { useState } from 'react'
import Link from 'next/link'

const RATING_CATEGORIES = [
  { key: 'leadership', label: 'Leadership', desc: 'Ability to guide, motivate, and take initiative' },
  { key: 'communication', label: 'Communication', desc: 'Clarity, listening, and professional interactions' },
  { key: 'teamwork', label: 'Teamwork', desc: 'Collaboration, cooperation, and team dynamics' },
  { key: 'reliability', label: 'Reliability', desc: 'Consistency, punctuality, and follow-through' },
  { key: 'technical_skills', label: 'Technical Skills', desc: 'Competency and expertise in their role' },
  { key: 'work_ethic', label: 'Work Ethic', desc: 'Dedication, effort, and professionalism' },
]

export default function DemoReferencePage() {
  const [ratings, setRatings] = useState<Record<string, number>>({
    leadership: 4, communication: 5, teamwork: 4, reliability: 5, technical_skills: 5, work_ethic: 4
  })
  const [wouldRehire, setWouldRehire] = useState('yes')
  const [overallRating, setOverallRating] = useState(5)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-indigo-600 text-white text-center py-2 text-sm font-medium">
        🎯 This is a demo — <Link href="/signup" className="underline">Sign up</Link> to create your own reference checks
      </div>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-sm text-white">RC</div>
            <span className="text-xl font-bold text-slate-800">RefCheck</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-1">Reference Check</h1>
          <p className="text-slate-500">
            for <span className="font-medium text-slate-700">Sarah Chen</span> — Senior Developer at TechCorp
          </p>
          <p className="text-sm text-slate-400 mt-2">
            Hi Alex, please take 3-5 minutes to provide your honest feedback. All responses are confidential.
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">Rate the Candidate</h2>
            {RATING_CATEGORIES.map(cat => (
              <div key={cat.key}>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-medium text-slate-700">{cat.label}</label>
                  <span className="text-sm text-slate-400">{ratings[cat.key]}/5</span>
                </div>
                <p className="text-xs text-slate-400 mb-2">{cat.desc}</p>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(n => (
                    <button key={n} type="button" onClick={() => setRatings(prev => ({...prev, [cat.key]: n}))}
                      className={`w-10 h-10 rounded-lg font-medium transition ${ratings[cat.key] === n
                        ? 'bg-indigo-600 text-white'
                        : ratings[cat.key] >= n
                          ? 'bg-indigo-100 text-indigo-600'
                          : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800">Your Assessment</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Key Strengths</label>
              <textarea rows={3} defaultValue="Sarah is an exceptional problem solver and natural leader. She consistently delivered high-quality code on tight deadlines and mentored junior team members with patience and clarity."
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Areas of Concern</label>
              <textarea rows={3} defaultValue="Sarah sometimes takes on too much work rather than delegating. She could benefit from being more comfortable saying no to stretch projects."
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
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
              <textarea rows={3} defaultValue="I would be thrilled to work with Sarah again. She elevated the entire team's performance during our time together."
                className="w-full border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          <Link href="/signup"
            className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-lg text-center transition">
            Sign Up to Create Your Own →
          </Link>

          <p className="text-center text-xs text-slate-400">
            This is a demo. <Link href="/signup" className="text-indigo-600 hover:text-indigo-700 font-medium">Create a free account</Link> to start collecting references.
            Powered by <Link href="/" className="text-indigo-600 font-medium">RefCheck</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
