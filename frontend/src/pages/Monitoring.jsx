import { useCallback } from 'react'
import { api } from '../api'
import { useApi, DataTable, PageLoader } from '../components/common'

const SECTIONS = [
  { title: 'Waste Generation Reports', fetch: () => api.getMonitoringReports(), filter: 'waste_generation', cols: [
    { key: 'title', label: 'Report' }, { key: 'province_name', label: 'Province' }, { key: 'report_date', label: 'Date' },
  ]},
  { title: 'Recycling Reports', fetch: () => api.getMonitoringReports(), filter: 'recycling', cols: [
    { key: 'title', label: 'Report' }, { key: 'province_name', label: 'Province' }, { key: 'report_date', label: 'Date' },
  ]},
  { title: 'Collection Reports', fetch: () => api.getMonitoringReports(), filter: 'collection', cols: [
    { key: 'title', label: 'Report' }, { key: 'province_name', label: 'Province' }, { key: 'report_date', label: 'Date' },
  ]},
  { title: 'Provincial Reports', fetch: () => api.getProvincialReports(), cols: [
    { key: 'title', label: 'Report' }, { key: 'province_name', label: 'Province' }, { key: 'report_type', label: 'Type' },
  ]},
  { title: 'National Reports', fetch: () => api.getNationalReports(), cols: [
    { key: 'title', label: 'Report' }, { key: 'report_type', label: 'Type' }, { key: 'report_date', label: 'Date' },
  ]},
  { title: 'Dashboard Analytics', fetch: () => api.getAnalytics(), cols: [
    { key: 'metric_name', label: 'Metric' }, { key: 'metric_value', label: 'Value' },
    { key: 'unit', label: 'Unit' }, { key: 'province_name', label: 'Province' },
  ]},
]

export default function Monitoring({ embedded = false }) {
  return (
    <div>
      {!embedded && (
        <div className="page-header">
          <h2>Monitoring & Reporting</h2>
          <p>Waste generation, recycling, collection, provincial and national reports</p>
        </div>
      )}

      {SECTIONS.map((section) => (
        <ReportSection key={section.title} section={section} />
      ))}
    </div>
  )
}

function ReportSection({ section }) {
  const fetcher = useCallback(async () => {
    const data = await section.fetch()
    if (section.filter) return (data || []).filter((r) => r.report_category === section.filter)
    return data
  }, [section])
  const { data, loading, error } = useApi(fetcher)

  return (
    <div className="card">
      <h3>{section.title}</h3>
      <PageLoader loading={loading} error={error}>
        <DataTable columns={section.cols} rows={data} emptyMessage={`No ${section.title.toLowerCase()}`} />
      </PageLoader>
    </div>
  )
}
