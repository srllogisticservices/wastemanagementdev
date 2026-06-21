export const ECD_LOGO_SRC = import.meta.env.VITE_ECD_LOGO_URL || '/ecd-logo1.svg'

/** Header only — PNG logo; footer/favicon keep ECD_LOGO_SRC */
export const ECD_HEADER_LOGO_SRC =
  import.meta.env.VITE_ECD_HEADER_LOGO_URL || '/ecd-logo.png'

/** Header background — Solomon Islands national flag banner */
export const ECD_HEADER_BG_SRC =
  import.meta.env.VITE_ECD_HEADER_BG_URL || '/solomon-islands-header-flag.png'

export const ECD_MINISTRY =
  'Ministry of Environment, Climate Change, Disaster Management and Meteorology'

export const ECD_MINISTRY_SHORT = 'MECDM'

export const ECD_DIVISION = 'Environment and Conservation Division'

export const PORTAL_NAME = 'Waste Management Database Portal'

export const PORTAL_FULL_NAME = `Solomon Islands ${PORTAL_NAME}`

export const ECD_BRAND_LINE = `${ECD_MINISTRY} | ${ECD_DIVISION}`

export const ECD_PORTAL_TAGLINE = `${PORTAL_NAME} — ${ECD_DIVISION}`
