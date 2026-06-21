import { useCallback, useMemo, useState } from 'react'
import { api } from '../api'
import { PORTAL_NAME } from '../branding'
import { useApi, PageLoader } from '../components/common'

function currentPeriod() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

const RANKING_WEIGHTS = [
  { label: 'Collection', pct: 40 },
  { label: 'Recycling', pct: 30 },
  { label: 'Complaint Resolution', pct: 20 },
  { label: 'Project Delivery', pct: 10 },
]

export default function Dashboard() {
  const [{ year, month }, setPeriod] = useState(currentPeriod)
  const fetchDashboard = useCallback(() => api.getDashboard(), [])
  const fetchRanking = useCallback(
    () => api.getProvincialPerformance(year, month),
    [year, month],
  )
  const fetchTrends = useCallback(() => api.getProvincialPerformanceTrends(12), [])

  const { data, loading, error } = useApi(fetchDashboard)
  const { data: ranking, loading: rankingLoading, error: rankingError } = useApi(fetchRanking)
  const { data: trendsData } = useApi(fetchTrends)

  const stats = data?.national_statistics || data
  const provinces = ranking?.provinces || data?.provincial_ranking?.provinces || []
  const periodLabel = ranking?.period?.label || data?.provincial_ranking?.period?.label || 'Current month'

  const trendSummary = useMemo(() => {
    const rows = trendsData?.trends || data?.provincial_trends || []
    const byProvince = {}
    rows.forEach((row) => {
      if (!byProvince[row.province_code]) {
        byProvince[row.province_code] = { name: row.province_name, months: 0, collection: 0 }
      }
      byProvince[row.province_code].months += 1
      byProvince[row.province_code].collection += row.collection_tons || 0
    })
    return Object.values(byProvince)
      .map((p) => ({ ...p, avg: p.months ? p.collection / p.months : 0 }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 5)
  }, [trendsData, data])

  const powerBiUrl = `${import.meta.env.VITE_API_URL || '/api'}/reports/powerbi/provincial-performance/?year=${year}&month=${month}`

  return (
    <div>
      <div className="page-header portal-brand-header dashboard-portal-banner">
        <h2>Dashboard</h2>
        <p>{PORTAL_NAME} — National overview and provincial performance trends</p>
      </div>

      <PageLoader loading={loading} error={error}>
        <section className="dashboard-section">
          <h3 className="section-title">
            Database Statistics for waste management for Solomon Islands
          </h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="label">Provinces</div>
              <div className="value">{stats?.provinces ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="label">Collection (tons)</div>
              <div className="value">{Number(stats?.total_collection_tons || 0).toFixed(1)}</div>
            </div>
            <div className="stat-card">
              <div className="label">Disposal (tons)</div>
              <div className="value">{Number(stats?.total_disposal_tons || 0).toFixed(1)}</div>
            </div>
            <div className="stat-card">
              <div className="label">Recycling (tons)</div>
              <div className="value">{Number(stats?.total_recycling_tons || 0).toFixed(1)}</div>
            </div>
            <div className="stat-card">
              <div className="label">Facilities</div>
              <div className="value">{stats?.facilities ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="label">GIS Locations</div>
              <div className="value">{stats?.gis_locations ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="label">Active Projects</div>
              <div className="value">{stats?.active_projects ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="label">Open Complaints</div>
              <div className="value">{stats?.open_complaints ?? 0}</div>
            </div>
          </div>
        </section>

        <section className="card dashboard-ranking-section">
          <div className="dashboard-ranking-header">
            <div>
              <h3>Provincial Performance Trend</h3>
              <p className="portal-form-desc">
                Compare provinces monthly. Rankings update automatically when waste, complaint,
                and project records are saved with their reporting dates.
              </p>
            </div>
            <div className="dashboard-period-filters">
              <label>
                Year
                <select
                  value={year}
                  onChange={(e) => setPeriod((p) => ({ ...p, year: Number(e.target.value) }))}
                >
                  {[year - 1, year, year + 1].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label>
                Month
                <select
                  value={month}
                  onChange={(e) => setPeriod((p) => ({ ...p, month: Number(e.target.value) }))}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {new Date(2000, m - 1, 1).toLocaleString('default', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <PageLoader loading={rankingLoading} error={rankingError}>
            <p className="portal-manage-note">
              Period: <strong>{periodLabel}</strong>
            </p>

            <div className="ranking-weights">
              <span className="ranking-weights-title">Province Ranking Score</span>
              {RANKING_WEIGHTS.map((w) => (
                <span key={w.label} className="chip">{w.pct}% {w.label}</span>
              ))}
            </div>

            <div className="grid-2 dashboard-ranking-grid">
              <div>
                <h4>Monthly Comparison</h4>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Province</th>
                      <th>Collection (tons)</th>
                      <th>Recycling (tons)</th>
                      <th>Complaints</th>
                    </tr>
                  </thead>
                  <tbody>
                    {provinces.length === 0 ? (
                      <tr>
                        <td colSpan={4}>No data for this month. Add activity records with dates.</td>
                      </tr>
                    ) : (
                      provinces
                        .slice()
                        .sort((a, b) => b.collection_tons - a.collection_tons)
                        .map((p) => (
                          <tr key={p.code}>
                            <td>{p.name}</td>
                            <td>{Number(p.collection_tons).toFixed(1)}</td>
                            <td>{Number(p.recycling_tons).toFixed(1)}</td>
                            <td>{p.complaints}</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>

              <div>
                <h4>Province Ranking</h4>
                <table className="data-table ranking-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Province</th>
                      <th>Score</th>
                      <th>Resolution %</th>
                      <th>Projects %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {provinces.length === 0 ? (
                      <tr>
                        <td colSpan={5}>Rankings appear when monthly data is available.</td>
                      </tr>
                    ) : (
                      provinces.map((p) => (
                        <tr key={p.code} className={p.rank <= 3 ? `rank-row-${p.rank}` : ''}>
                          <td><span className="rank-badge">{p.rank}</span></td>
                          <td>{p.name}</td>
                          <td>{p.scores?.total?.toFixed(1)}</td>
                          <td>{p.complaint_resolution_rate?.toFixed(1)}</td>
                          <td>{p.project_delivery_rate?.toFixed(1)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {trendSummary.length > 0 && (
              <div className="dashboard-trend-hint">
                <h4>12-Month Trend (avg collection tons)</h4>
                <ul className="category-list">
                  {trendSummary.map((p) => (
                    <li key={p.name}>
                      <span>{p.name}</span>
                      <span className="subcategory-tag">{p.avg.toFixed(1)} tons / month</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="portal-form-desc dashboard-powerbi-note">
              <strong>Power BI:</strong> Connect using Get Data → Web → Advanced → URL:{' '}
              <code>{powerBiUrl}</code>
              {' '}(refresh to load latest rankings and monthly trends).
            </p>
          </PageLoader>
        </section>

        <section className="card">
          <h3>All-Time Provincial Summary</h3>
          {(data?.provincial_performance || data?.province_breakdown || []).length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Province</th><th>Collection</th><th>Disposal</th>
                  <th>Recycling</th><th>Complaints</th><th>Facilities</th>
                </tr>
              </thead>
              <tbody>
                {(data.provincial_performance || data.province_breakdown).map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{Number(p.collection_tons).toFixed(1)}</td>
                    <td>{Number(p.disposal_tons).toFixed(1)}</td>
                    <td>{Number(p.recycling_tons).toFixed(1)}</td>
                    <td>{p.complaints ?? '—'}</td>
                    <td>{p.facilities ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="loading">No provincial performance data.</p>
          )}
        </section>
      </PageLoader>
    </div>
  )
}
