'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Candidate {
  id: string
  name: string
  position: string
  email: string | null
  status: string
  created_at: string
  reference_requests?: { id: string; status: string }[]
}

export default function DashboardPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    loadCandidates()
  }, [])

  async function loadCandidates() {
    const { data } = await supabase
      .from('candidates')
      .select('*, reference_requests(id, status)')
      .order('created_at', { ascending: false })
    setCandidates(data || [])
    setLoading(false)
  }

  async function addCandidate(e: React.FormEvent) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('candidates').insert({
      user_id: user.id,
      name,
      position,
      email: email || null,
    })

    setName('')
    setPosition('')
    setEmail('')
    setShowForm(false)
    loadCandidates()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const getCompletedCount = (c: Candidate) =>
    c.reference_requests?.filter(r => r.status === 'completed').length || 0
  const getTotalCount = (c: Candidate) =>
    c.reference_requests?.length || 0

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-sm">RC</div>
            <span className="text-xl font-bold">RefCheck</span>
          </Link>
          <button onClick={handleLogout} className="text-slate-400 hover:text-white text-sm">Sign Out</button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Candidates</h1>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-medium transition flex items-center gap-2">
            <span className="text-xl leading-none">+</span> Add Candidate
          </button>
        </div>

        {showForm && (
          <form onSubmit={addCandidate} className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6 space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Full Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Sarah Chen" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Position *</label>
                <input value={position} onChange={e => setPosition(e.target.value)} required
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Senior Developer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="sarah@email.com" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-medium transition">
                Add Candidate
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white transition">
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading...</div>
        ) : candidates.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/30 border border-slate-800 rounded-xl">
            <div className="text-4xl mb-4">📋</div>
            <h2 className="text-xl font-semibold mb-2">No candidates yet</h2>
            <p className="text-slate-400 mb-4">Add your first candidate to start collecting references.</p>
            <button onClick={() => setShowForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-medium transition">
              Add Your First Candidate
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {candidates.map(c => (
              <Link key={c.id} href={`/dashboard/${c.id}`}
                className="block bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-indigo-500/30 transition group">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold group-hover:text-indigo-400 transition">{c.name}</h3>
                    <p className="text-slate-400">{c.position}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm text-slate-400">
                        {getCompletedCount(c)}/{getTotalCount(c)} references
                      </div>
                      <div className={`text-xs font-medium ${getCompletedCount(c) === getTotalCount(c) && getTotalCount(c) > 0 ? 'text-green-400' : 'text-amber-400'}`}>
                        {getTotalCount(c) === 0 ? 'No references added' : getCompletedCount(c) === getTotalCount(c) ? '✓ Complete' : 'In Progress'}
                      </div>
                    </div>
                    <span className="text-slate-600 group-hover:text-indigo-400 transition">→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
