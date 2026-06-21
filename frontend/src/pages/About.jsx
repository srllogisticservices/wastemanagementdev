import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { ECD_DIVISION, ECD_MINISTRY, ECD_MINISTRY_SHORT } from '../branding'

const ABOUT_TABS = [
  { id: 'responsibilities', label: 'ECD Responsibilities' },
  { id: 'concerns', label: 'Current Priority Environmental Concerns' },
  { id: 'legislation', label: 'Legislative Framework' },
]

const ECD_RESPONSIBILITIES = [
  'Environmental Impact Assessments (EIA)',
  'Biodiversity Conservation',
  'Protected Areas Management',
  'Waste Management',
  'Pollution Prevention and Control',
  'Climate Change Adaptation Support',
  'Environmental Monitoring and Compliance',
  'Environmental Awareness and Education',
  'Sustainable Resource Management',
]

const PRIORITY_CONCERNS = [
  {
    title: 'Biodiversity & Ecosystem Conservation',
    items: [
      'Loss of biodiversity',
      'Species extinction',
      'Habitat destruction',
      'Forest degradation',
      'Mangrove loss',
      'Coral reef degradation',
      'Invasive species',
    ],
  },
  {
    title: 'Climate Change Impacts',
    items: [
      'Sea level rise',
      'Coastal erosion',
      'Saltwater intrusion',
      'Extreme weather events',
      'Reduced freshwater availability',
    ],
  },
  {
    title: 'Pollution & Waste Management',
    items: [
      'Solid waste accumulation',
      'Plastic pollution',
      'Marine pollution',
      'Hazardous waste management',
      'Wastewater contamination',
    ],
  },
  {
    title: 'Natural Resource Management',
    items: [
      'Unsustainable logging',
      'Land degradation',
      'Soil erosion',
      'Sedimentation',
      'Unsustainable fishing practices',
      'Coastal resource depletion',
    ],
  },
  {
    title: 'Key Environmental Threats',
    items: [
      'Commercial Logging',
      'Land Clearing',
      'Urbanization',
      'Population Growth',
      'Poor Waste Disposal',
      'Unsustainable Agriculture',
      'Mining Activities',
      'Climate Change',
      'Marine Pollution',
      'Illegal Wildlife Trade',
      'Unsustainable Fishing Methods',
    ],
  },
]

const LEGISLATIVE_FRAMEWORK = [
  {
    title: 'Environment Act 1998 & Environment Regulations 2008',
    provisions: [
      'Environmental Impact Assessment (EIA)',
      'Development Consent Processes',
      'Pollution Control',
      'Waste Management Regulation',
      'Environmental Compliance Monitoring',
    ],
  },
  {
    title: 'Wildlife Protection and Management Act 1998',
    provisions: [
      'Wildlife Protection',
      'Regulation of International Wildlife Trade',
      'Conservation of Native Species',
      'Biodiversity Protection',
    ],
  },
  {
    title: 'Protected Areas Act 2010',
    provisions: [
      'Establishment of Protected Areas',
      'Conservation of Biodiversity',
      'Community-Based Conservation',
      'Sustainable Resource Management',
    ],
  },
]

export default function About() {
  const [activeTab, setActiveTab] = useState(ABOUT_TABS[0].id)

  return (
    <div className="about-page">
      <PageHeader title="About ECD">
        {ECD_DIVISION} — {ECD_MINISTRY}
      </PageHeader>

      <div className="card">
        <p>
          The Environment and Conservation Division (ECD) was established in 1985 and operates under
          the Ministry of Environment, Climate Change, Disaster Management and Meteorology ({ECD_MINISTRY_SHORT}).
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Vision</h3>
          <p className="about-statement">
            A healthy, resilient, and sustainably managed environment for present and future
            generations of Solomon Islanders.
          </p>
        </div>
        <div className="card">
          <h3>Mission</h3>
          <p className="about-statement">
            To protect, conserve, restore, and sustainably manage Solomon Islands&apos; environment
            and natural resources through effective policies, legislation, environmental monitoring,
            community participation, and sustainable development initiatives.
          </p>
        </div>
      </div>

      <div className="about-tabs" role="tablist" aria-label="About ECD sections">
        {ABOUT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`about-tab${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card about-tab-panel" role="tabpanel">
        {activeTab === 'responsibilities' && (
          <>
            <h3>ECD is responsible for:</h3>
            <ul className="about-responsibilities">
              {ECD_RESPONSIBILITIES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {activeTab === 'concerns' && (
          <div className="about-concerns-grid">
            {PRIORITY_CONCERNS.map((group, index) => (
              <section key={group.title} className="about-concern-group">
                <h4>{index + 1}) {group.title}</h4>
                <ul className="about-responsibilities">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {activeTab === 'legislation' && (
          <div className="about-concerns-grid">
            {LEGISLATIVE_FRAMEWORK.map((act, index) => (
              <section key={act.title} className="about-concern-group">
                <h4>{index + 1}) {act.title}</h4>
                <p className="about-provisions-label">Provides for:</p>
                <ul className="about-responsibilities">
                  {act.provisions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
