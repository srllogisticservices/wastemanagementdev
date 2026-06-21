import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const TYPE_FILTER_MAP = {
  facility: 'facility_types',
  project: 'project_types',
  document: 'document_types',
  gis_location: 'location_types',
  complaint: 'complaint_types',
}

const STATUS_FILTER_MAP = {
  facility: 'facility_statuses',
  project: 'project_statuses',
  complaint: 'complaint_statuses',
}

function emptyFilters() {
  return {
    q: '',
    entity_type: '',
    province: '',
    type: '',
    status: '',
    date_from: '',
    date_to: '',
  }
}

export default function Search() {
  const { isStaff } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filters, setFilters] = useState(() => ({
    ...emptyFilters(),
    q: searchParams.get('q') || '',
    entity_type: searchParams.get('entity_type') || '',
    province: searchParams.get('province') || '',
    type: searchParams.get('type') || '',
    status: searchParams.get('status') || '',
    date_from: searchParams.get('date_from') || '',
    date_to: searchParams.get('date_to') || '',
  }))
  const [filterOptions, setFilterOptions] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.searchFilters()
      .then(setFilterOptions)
      .catch(() => setFilterOptions({ entity_types: [], provinces: [] }))
  }, [])

  const runSearch = useCallback(async (nextFilters) => {
    setLoading(true)
    setError('')
    try {
      const data = await api.globalSearch(nextFilters)
      setResults(data)
    } catch (err) {
      setError(err.message || 'Search failed')
      setResults(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const q = searchParams.get('q') || ''
    const entity_type = searchParams.get('entity_type') || ''
    const province = searchParams.get('province') || ''
    const type = searchParams.get('type') || ''
    const status = searchParams.get('status') || ''
    const date_from = searchParams.get('date_from') || ''
    const date_to = searchParams.get('date_to') || ''

    const next = { q, entity_type, province, type, status, date_from, date_to }
    setFilters(next)

    const hasQuery = q.trim().length >= 2
    const hasFilter = entity_type || province || type || status || date_from || date_to
    if (hasQuery || hasFilter) {
      runSearch(next)
    } else {
      setResults(null)
    }
  }, [searchParams, runSearch])

  const typeOptions = useMemo(() => {
    if (!filterOptions || !filters.entity_type) return []
    const key = TYPE_FILTER_MAP[filters.entity_type]
    return key ? filterOptions[key] || [] : []
  }, [filterOptions, filters.entity_type])

  const statusOptions = useMemo(() => {
    if (!filterOptions || !filters.entity_type) return []
    const key = STATUS_FILTER_MAP[filters.entity_type]
    return key ? filterOptions[key] || [] : []
  }, [filterOptions, filters.entity_type])

  const handleChange = (field, value) => {
    setFilters((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'entity_type') {
        next.type = ''
        next.status = ''
      }
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    setSearchParams(params)
  }

  const handleClear = () => {
    setFilters(emptyFilters())
    setSearchParams({})
    setResults(null)
    setError('')
  }

  return (
    <div className="search-page">
      <div className="page-header portal-brand-header">
        <h2>Search Database</h2>
        <p>
          Search provinces, facilities, projects, documents, GIS locations, waste activities,
          and programs{isStaff ? ' — staff can also search complaint records' : ''}.
        </p>
      </div>

      <form className="search-panel card" onSubmit={handleSubmit}>
        <div className="search-main-row">
          <label className="search-query-field">
            <span>Search keywords</span>
            <input
              type="search"
              value={filters.q}
              onChange={(e) => handleChange('q', e.target.value)}
              placeholder="e.g. landfill, Malaita, recycling, ordinance…"
              autoComplete="off"
            />
          </label>
          <button type="submit" className="header-login-btn search-submit-btn" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>

        <div className="search-filters-grid">
          <label>
            <span>Record type</span>
            <select
              value={filters.entity_type}
              onChange={(e) => handleChange('entity_type', e.target.value)}
            >
              <option value="">All types</option>
              {(filterOptions?.entity_types || []).map((t) => (
                <option key={t.key} value={t.key}>{t.label}</option>
              ))}
            </select>
          </label>

          <label>
            <span>Province</span>
            <select
              value={filters.province}
              onChange={(e) => handleChange('province', e.target.value)}
              disabled={Boolean(filterOptions?.scoped_province_id)}
            >
              <option value="">All provinces</option>
              {(filterOptions?.provinces || []).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>

          {typeOptions.length > 0 && (
            <label>
              <span>Type</span>
              <select value={filters.type} onChange={(e) => handleChange('type', e.target.value)}>
                <option value="">Any type</option>
                {typeOptions.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
            </label>
          )}

          {statusOptions.length > 0 && (
            <label>
              <span>Status</span>
              <select value={filters.status} onChange={(e) => handleChange('status', e.target.value)}>
                <option value="">Any status</option>
                {statusOptions.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </label>
          )}

          <label>
            <span>Date from</span>
            <input
              type="date"
              value={filters.date_from}
              onChange={(e) => handleChange('date_from', e.target.value)}
            />
          </label>

          <label>
            <span>Date to</span>
            <input
              type="date"
              value={filters.date_to}
              onChange={(e) => handleChange('date_to', e.target.value)}
            />
          </label>
        </div>

        <div className="search-actions">
          <button type="button" className="search-clear-btn" onClick={handleClear}>
            Clear filters
          </button>
        </div>
      </form>

      {error && <div className="login-error search-error">{error}</div>}

      {results?.message && !results.count && (
        <p className="search-hint">{results.message}</p>
      )}

      {results && results.count > 0 && (
        <section className="search-results">
          <h3 className="section-title">
            {results.count} result{results.count === 1 ? '' : 's'}
            {results.query ? ` for “${results.query}”` : ''}
          </h3>

          {Object.keys(results.facets || {}).length > 0 && (
            <div className="search-facets">
              {Object.entries(results.facets).map(([key, count]) => {
                const label = filterOptions?.entity_types?.find((t) => t.key === key)?.label || key
                return (
                  <span key={key} className="search-facet-chip">
                    {label}: {count}
                  </span>
                )
              })}
            </div>
          )}

          <ul className="search-hit-list">
            {results.hits.map((hit) => (
              <li key={`${hit.entity_type}-${hit.id}`} className="search-hit card">
                <div className="search-hit-meta">
                  <span className="search-hit-type">{hit.entity_label}</span>
                  {hit.date && <span className="search-hit-date">{hit.date}</span>}
                </div>
                <Link to={hit.detail_path} className="search-hit-title">
                  {hit.title}
                </Link>
                {hit.subtitle && <p className="search-hit-subtitle">{hit.subtitle}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {results && results.count === 0 && !results.message && (
        <p className="search-hint">No records matched your search. Try different keywords or filters.</p>
      )}
    </div>
  )
}
