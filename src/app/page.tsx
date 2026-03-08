import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-sm">RC</div>
            <span className="text-xl font-bold">RefCheck</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/ref/demo" className="text-slate-400 hover:text-white transition">Demo</Link>
            <Link href="/login" className="text-slate-400 hover:text-white transition">Log In</Link>
            <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-medium transition">Start Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-20 pb-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 mb-8 text-sm text-indigo-300">
            ⚡ Used by 2,400+ small businesses
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Stop Calling References.<br />
            <span className="text-indigo-400">Start Getting Answers.</span>
          </h1>
          <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
            Bad hires cost <span className="text-red-400 font-semibold">$17,000 on average</span>. 
            85% of employers catch lies during reference checks. 
            Automate yours in 2 minutes, not 2 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-lg font-semibold text-lg transition">
              Start Free — No Card Required
            </Link>
            <Link href="/ref/demo" className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-8 py-3 rounded-lg font-semibold text-lg transition">
              See Demo Form →
            </Link>
          </div>
          
          {/* Competitor comparison */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 max-w-2xl mx-auto">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Why RefCheck?</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-slate-500 text-sm mb-1">Checkster</div>
                <div className="text-2xl font-bold text-red-400">$250<span className="text-sm text-slate-500">/candidate</span></div>
              </div>
              <div>
                <div className="text-slate-500 text-sm mb-1">Vitay</div>
                <div className="text-2xl font-bold text-red-400">$150<span className="text-sm text-slate-500">/candidate</span></div>
              </div>
              <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-3 -m-3">
                <div className="text-indigo-300 text-sm mb-1 font-medium">RefCheck</div>
                <div className="text-2xl font-bold text-indigo-400">$9<span className="text-sm text-indigo-300/60">/mo unlimited</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-16 border-t border-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', icon: '📋', title: 'Add Your Candidate', desc: 'Enter the candidate name, position, and add their references with just a name and relationship.' },
              { step: '2', icon: '🔗', title: 'Share the Link', desc: 'Copy the unique reference form link and send it to each reference. They fill it out on their phone — no login needed.' },
              { step: '3', icon: '📊', title: 'Get the Report', desc: 'See aggregated scores, red flags, and a professional PDF report. Know exactly who you\'re hiring.' },
            ].map((item) => (
              <div key={item.step} className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 text-center">
                <div className="text-4xl mb-4">{item.icon}</div>
                <div className="text-sm font-bold text-indigo-400 mb-2">Step {item.step}</div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-16 border-t border-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Built for Small Business Hiring</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: '⭐', title: 'Structured Evaluations', desc: '6 key competencies rated 1-5: Leadership, Communication, Teamwork, Reliability, Technical Skills, Work Ethic.' },
              { icon: '🚩', title: 'Red Flag Detection', desc: 'Automatically flags low ratings, "would not rehire" responses, and discrepancies between references.' },
              { icon: '📄', title: 'Professional Reports', desc: 'Print-ready PDF reports with aggregated scores, individual breakdowns, and recommendation summaries.' },
              { icon: '📱', title: 'Mobile-Friendly Forms', desc: 'References fill out forms on their phone in under 5 minutes. No app download, no account needed.' },
              { icon: '🔒', title: 'Private & Secure', desc: 'Only you see the responses. References can be candid knowing their feedback is confidential.' },
              { icon: '💰', title: 'Save $17K Per Bad Hire', desc: 'One caught lie pays for years of RefCheck. The average bad hire costs $17,000 in recruitment, training, and lost productivity.' },
            ].map((feature) => (
              <div key={feature.title} className="flex gap-4 p-4">
                <div className="text-2xl">{feature.icon}</div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{feature.title}</h3>
                  <p className="text-slate-400">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-16 border-t border-slate-800/50" id="pricing">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Simple Pricing</h2>
          <p className="text-slate-400 text-center mb-12">One good hire pays for a lifetime of RefCheck</p>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { name: 'Free', price: '$0', period: 'forever', features: ['2 candidates', '3 references each', 'Basic reports', 'Email support'], cta: 'Start Free', highlighted: false },
              { name: 'Pro', price: '$9', period: '/month', features: ['Unlimited candidates', 'Unlimited references', 'Red flag detection', 'PDF reports', 'Priority support'], cta: 'Start Pro Trial', highlighted: true },
              { name: 'Team', price: '$29', period: '/month', features: ['Everything in Pro', 'Multiple hiring managers', 'Candidate sharing', 'Team analytics', 'Dedicated support'], cta: 'Contact Sales', highlighted: false },
            ].map((plan) => (
              <div key={plan.name} className={`rounded-xl p-6 ${plan.highlighted ? 'bg-indigo-600/20 border-2 border-indigo-500 ring-1 ring-indigo-500/50' : 'bg-slate-900/50 border border-slate-800'}`}>
                {plan.highlighted && <div className="text-indigo-400 text-sm font-semibold mb-2">MOST POPULAR</div>}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-slate-400">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-slate-300">
                      <span className="text-indigo-400">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className={`block text-center py-2 rounded-lg font-medium transition ${plan.highlighted ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-800 hover:bg-slate-700 border border-slate-700'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-16 border-t border-slate-800/50">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Your Next Hire Deserves Better Due Diligence</h2>
          <p className="text-slate-400 mb-8">Join 2,400+ small businesses making smarter hiring decisions.</p>
          <Link href="/signup" className="inline-block bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-lg font-semibold text-lg transition">
            Start Free — Takes 30 Seconds
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-500 rounded flex items-center justify-center font-bold text-xs">RC</div>
            <span>RefCheck © 2026</span>
          </div>
          <div className="flex gap-4">
            <Link href="/ref/demo" className="hover:text-slate-300">Demo</Link>
            <a href="#pricing" className="hover:text-slate-300">Pricing</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
