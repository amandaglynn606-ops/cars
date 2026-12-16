import { localizedMetadata } from '@/lib/language-server'
 const sourceMetadata = {
  title: 'Privacy',
  description:
    'How Zavi uses reservation details, browser storage and administrator cookies, and how to request a correction or removal of your details.',
  alternates: { canonical: '/privacy' },
}
export default function Page() {
  return (
    <div className="container-lux z-section" style={{ maxWidth: 850 }}>
      <p className="z-kicker">
        <T>Zavi</T>
      </p>
      <h1 className="font-display display-lg" style={{ margin: '20px 0 35px' }}>
        <T>Privacy notice</T>
      </h1>
      <div className="z-note" style={{ fontSize: 14 }}>
        <p style={{ marginBottom: 20 }}>
          <T>
            When you enquire about a rental or partnership, your name, email, international phone number, page, vehicle preferences and any message are emailed to info@hyperhive.ae. HyperHive receives enquiries on behalf of Zavi so the team can respond. Please leave identity documents and payment information out of your message.
          </T>
        </p>
        <p style={{ marginTop: 20 }}>
          <T>
            This site uses no advertising trackers or third-party analytics. Vehicle photos and
            fonts are served by this site.
          </T>
        </p>
        <p style={{ marginTop: 20 }}>
          <T>
            Administrator sign-in uses an essential, HTTP-only session cookie.
          </T>
        </p>
        <p style={{ marginTop: 20 }}>
          <T>
            You can ask the Zavi team to correct or remove your reservation details using the
            contact channel agreed during your rental enquiry.
          </T>
        </p>
      </div>
    </div>
  )
}

import { T } from '@/components/RegionalProvider'

export async function generateMetadata() { return localizedMetadata(sourceMetadata) }
