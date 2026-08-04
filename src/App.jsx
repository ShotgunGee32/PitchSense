import { useState, useEffect } from 'react'

const SMART_QUERIES = [
  "What's Arsenal's form over the last 5 matches?",
  "How does Arsenal score at home vs away this season?",
  "Where does Arsenal rank in the league right now?",
  "What's Arsenal's next fixture?"
]

export default function App() {
  const [snapshot, setSnapshot] = useState(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function runQuery(q) {
    if (!q.trim() || loading) return
    setLoading(true)
    setError('')
    setAnswer('')
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q })
      })
      if (!res.ok) throw new Error('Request failed')
      const data = await res.json()
      setAnswer(data.answer)
      if (data.snapshot) setSnapshot(data.snapshot)
    } catch (err) {
      setError('Could not reach the data source. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <div className="header">
        <h1 className="title">PITCH<span>SENSE</span></h1>
        <div className="subtitle">Arsenal Performance Intelligence — Prototype</div>
      </div>

      {snapshot && (
        <div className="snapshot">
          <div className="snap-card">
            <div className="snap-label">League Position</div>
            <div className="snap-value">{snapshot.position}</div>
          </div>
          <div className="snap-card">
            <div className="snap-label">Last 5 Form</div>
            <div className="form-chips">
              {snapshot.form?.map((r, i) => (
                <div key={i} className={`chip ${r}`}>{r}</div>
              ))}
            </div>
          </div>
          <div className="snap-card">
            <div className="snap-label">Next Fixture</div>
            <div className="snap-value" style={{ fontSize: '13px' }}>{snapshot.nextFixture}</div>
          </div>
        </div>
      )}

      <div className="smart-queries">
        {SMART_QUERIES.map((q, i) => (
          <button key={i} className="smart-btn" onClick={() => { setQuestion(q); runQuery(q) }}>
            {q}
          </button>
        ))}
      </div>

      <div className="query-box">
        <textarea
          className="query-input"
          rows={2}
          placeholder="Ask anything about Arsenal's current season…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <div className="query-footer">
          <button className="ask-btn" disabled={loading} onClick={() => runQuery(question)}>
            {loading ? 'Analyzing…' : 'Ask'}
          </button>
        </div>
      </div>

      {loading && <div className="loading">Pulling live match data and analyzing…</div>}
      {error && <div className="error-text">{error}</div>}

      {answer && (
        <div className="answer-card">
          <div className="answer-label">ANALYSIS</div>
          <div className="answer-text">{answer}</div>
        </div>
      )}
    </div>
  )
}
