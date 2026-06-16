import { useCallback } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import { useApi, PageLoader } from '../components/common'

export default function Categories() {
  const { isProvincialPortalOnly, provinceName } = useAuth()
  const fetchCategories = useCallback(() => api.getCategories(), [])
  const { data, loading, error } = useApi(fetchCategories)

  return (
    <div>
      <ProvincialScopeBanner />
      <div className="page-header">
        <h2>Waste Categories</h2>
        <p>
          {isProvincialPortalOnly
            ? `National classification framework for ${provinceName} provincial waste data entry`
            : 'Solid, Liquid, Healthcare, E-Waste, and Hazardous waste classifications'}
        </p>
      </div>

      <PageLoader loading={loading} error={error}>
        <div className="grid-2">
          {(data || []).map((cat) => (
            <div className="card" key={cat.id}>
              <h3>{cat.name}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                {cat.description}
              </p>
              <ul className="category-list">
                {(cat.subcategories || []).map((sub) => (
                  <li key={sub.id}>
                    <span>{sub.name}</span>
                    <span className="subcategory-tag">{sub.code}</span>
                  </li>
                ))}
                {(!cat.subcategories || cat.subcategories.length === 0) && (
                  <li><span style={{ color: 'var(--text-muted)' }}>No sub-categories</span></li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </PageLoader>
    </div>
  )
}
