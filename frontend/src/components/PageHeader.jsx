/**
 * Branded page header — title aligns with sidebar navigation labels.
 */
export default function PageHeader({ title, children, branded = true }) {
  return (
    <div className={`page-header${branded ? ' portal-brand-header' : ''}`}>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}
