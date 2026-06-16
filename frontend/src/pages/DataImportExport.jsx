import DataImportExportPanel from '../components/DataImportExportPanel'
import { useAuth } from '../context/AuthContext'

export default function DataImportExport() {
  const { user } = useAuth()
  const isProvincial = user?.portal_scope === 'provincial'

  return (
    <div>
      <div className="page-header portal-brand-header">
        <h2>Data Import / Export</h2>
        <p>
          {isProvincial
            ? `${user?.province_name || 'Provincial'} — ECD standard templates for provincial waste data`
            : 'ECD standard templates — national and provincial data import and export'}
        </p>
      </div>

      {isProvincial && (
        <div className="card provincial-scope-banner">
          <strong>Provincial scope</strong>
          <p>
            You may import and export data for <strong>{user?.province_name}</strong> only.
            Files are submitted for national administrator approval before being applied to the database.
          </p>
        </div>
      )}

      <DataImportExportPanel />
    </div>
  )
}
