import Monitoring from './Monitoring'

export default function Reports() {
  return (
    <div>
      <div className="page-header portal-brand-header">
        <h2>Reports</h2>
        <p>Monitoring, provincial and national waste management reports</p>
      </div>
      <Monitoring embedded />
    </div>
  )
}
