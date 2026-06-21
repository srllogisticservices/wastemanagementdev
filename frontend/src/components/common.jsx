import { useState, useEffect, useCallback } from 'react'

export const fetchEmptyList = () => Promise.resolve([])

export function useApi(fetcher, { enabled = true } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetcher()
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [fetcher, enabled])

  return { data, loading, error }
}

export function useRefreshableApi(fetcher, { enabled = true } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    fetcher()
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [fetcher, enabled, version])

  return { data, loading, error, reload }
}

export function DataTable({ columns, rows, emptyMessage = 'No data available' }) {
  if (!rows || rows.length === 0) {
    return <p className="loading">{emptyMessage}</p>
  }

  return (
    <table className="data-table">
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row.id || i}>
            {columns.map((col) => (
              <td key={col.key}>
                {col.render ? col.render(row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function StatusBadge({ status }) {
  const cls = status === 'active' ? 'badge-active'
    : status === 'completed' ? 'badge-completed'
    : 'badge-planned'
  return <span className={`badge ${cls}`}>{status}</span>
}

export function PageLoader({ loading, error, children }) {
  if (loading) return <div className="loading">Loading...</div>
  if (error) {
    const hint = /not responding|ECONNREFUSED|Failed to fetch|NetworkError/i.test(error)
      ? ' Ensure the backend API is running.'
      : ''
    return <div className="error">Error: {error}.{hint}</div>
  }
  return children
}
