import type { Metadata } from 'next'
import EnquiryForm from '@/components/EnquiryForm'
import F from '@/components/F'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Start a project with onemorestorey, architecture and interiors in Sonipat, Haryana.',
}

export default function Contact() {
  return (
    <div className="wrap page contact">
      <div className="grid">
        <div className="l">
          <h1>Start a project</h1>
          <p>Tell us what you are building, where, and roughly when. We reply within two working days.</p>
          <dl>
            <dt>Studio</dt><dd>{site.address}<br />{site.city}<br /><a className="map" href={site.mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps &rarr;</a></dd>
            <dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd>
            <dt>Phone and WhatsApp</dt><dd><F v={site.phone} /></dd>
            <dt>Instagram</dt><dd><F v={site.instagram} /></dd>
          </dl>
        </div>
        <EnquiryForm />
      </div>
    </div>
  )
}
