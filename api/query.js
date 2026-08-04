const ARSENAL_TEAM_ID = 57
const FOOTBALL_API_BASE = 'https://api.football-data.org/v4'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { question } = req.body
  if (!question) {
    return res.status(400).json({ error: 'Missing question' })
  }

  const headers = { 'X-Auth-Token': process.env.FOOTBALL_DATA_API_KEY }

  try {
    const [standingsRes, finishedRes, scheduledRes] = await Promise.all([
      fetch(`${FOOTBALL_API_BASE}/competitions/PL/standings`, { headers }),
      fetch(`${FOOTBALL_API_BASE}/teams/${ARSENAL_TEAM_ID}/matches?status=FINISHED&season=2025&limit=15`, { headers }),
      fetch(`${FOOTBALL_API_BASE}/teams/${ARSENAL_TEAM_ID}/matches?status=SCHEDULED&limit=5`, { headers })
    ])

    const standings = await standingsRes.json()
    const finished = await finishedRes.json()
    const scheduled = await scheduledRes.json()

    const table = standings.standings?.[0]?.table || []
    const arsenalRow = table.find(t => t.team.id === ARSENAL_TEAM_ID)

    const recentMatches = (finished.matches || []).map(m => ({
      date: m.utcDate,
      home: m.homeTeam.name,
      away: m.awayTeam.name,
      homeScore: m.score.fullTime.home,
      awayScore: m.score.fullTime.away
    }))

    const form = recentMatches.slice(0, 5).reverse().map(m => {
      const isHome = m.home.includes('Arsenal')
      const arsenalScore = isHome ? m.homeScore : m.awayScore
      const oppScore = isHome ? m.awayScore : m.homeScore
      if (arsenalScore > oppScore) return 'W'
      if (arsenalScore < oppScore) return 'L'
      return 'D'
    })

    const nextMatch = scheduled.matches?.[0]
    const nextFixture = nextMatch
      ? `${nextMatch.homeTeam.name} vs ${nextMatch.awayTeam.name}`
      : 'TBD'

    const snapshot = {
      position: arsenalRow?.position ?? '—',
      form,
      nextFixture
    }

    const dataContext = {
      currentStanding: arsenalRow,
      fullTable: table.map(t => ({ position: t.position, team: t.team.name, points: t.points, played: t.playedGames })),
      recentMatches,
      upcomingFixtures: (scheduled.matches || []).map(m => ({
        date: m.utcDate,
        home: m.homeTeam.name,
        away: m.awayTeam.name
      }))
    }

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 500,
        system: `You are a football data analyst for Arsenal FC. Answer the question using ONLY the JSON data provided below. Cite specific numbers. Keep answers to 3-5 sentences, direct and analytical, like a real scouting/analysis note — no filler.\n\nDATA:\n${JSON.stringify(dataContext)}`,
        messages: [{ role: 'user', content: question }]
      })
    })

    const anthropicData = await anthropicRes.json()
    const answer = anthropicData.content?.find(c => c.type === 'text')?.text || 'No analysis available.'

    return res.status(200).json({ answer, snapshot })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to process query' })
  }
}
