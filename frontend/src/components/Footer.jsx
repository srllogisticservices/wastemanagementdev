import { ECD_DIVISION, ECD_LOGO_SRC, ECD_MINISTRY } from '../branding'

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-left">
        <span className="footer-copyright">
          Copyright © 2026 —{' '}
          <a
            href="https://www.srllogisticsandholdings.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-copyright-link"
          >
            SRL Logistics &amp; Holdings
          </a>
        </span>
      </div>

      <div className="footer-right">
        <div className="footer-ecd-brand" aria-label={ECD_DIVISION}>
          <img
            src={ECD_LOGO_SRC}
            alt="ECD logo"
            className="footer-logo-image"
            width={44}
            height={44}
          />
          <div className="footer-logo-text">
            <span className="footer-logo-division">{ECD_DIVISION}</span>
            <span className="footer-logo-ministry">{ECD_MINISTRY}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
