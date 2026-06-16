import { ECD_LOGO_SRC } from '../branding'

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-left">
        <span className="footer-copyright">© 2026 — SRL logistics &amp; holdings</span>
      </div>

      <div className="footer-right">
        <div className="footer-ecd-brand" aria-label="Environment Conservation Division">
          <img
            src={ECD_LOGO_SRC}
            alt="Environment Conservation Division logo"
            className="footer-logo-image"
            width={44}
            height={44}
          />
          <div className="footer-logo-text">
            <span className="footer-logo-division">Environment Conservation Division</span>
            <span className="footer-logo-ministry">
              Ministry of Environment, Climate Change, Disaster Management and Meteorology
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
