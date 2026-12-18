import type { Metadata } from 'next'
import Image from 'next/image'
import EnquiryForm from '@/components/EnquiryForm'
import Faqs from '@/components/Faqs'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact onemorestorey, an architecture and interiors studio based in Sonipat, working across Delhi NCR.',
}

export default function Contact() {
  return (
    <div className="wrap page contact">
      <header className="chead">
        <h1>Contact</h1>
        <p>The quickest way to reach us is a call or a WhatsApp message.</p>
        <a className="bigtel" href={site.phoneHref}>{site.phone}</a>
        <div className="cacts">
          <a className="btn acc" href={site.phoneHref}>Call</a>
          <a className="btn" href={site.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className="cmail" href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </header>

      <div className="grid cbody">
        <div className="cform">
          <h2>Or send us the details</h2>
          <p className="k">Fill this in and WhatsApp opens with it all typed out, ready to send. Only your name and phone are needed.</p>
          <EnquiryForm />
        </div>
        <aside className="cstudio" aria-label="Studio">
          <figure>
            <Image src="/img/projects/studio-office/02.jpg" alt="The onemorestorey office: a lounge with a curved plaster wall and a corridor of framed drawings" width={1800} height={1800} sizes="(max-width: 860px) 100vw, 34vw" />
            <figcaption>Our office, as designed. 3D render.</figcaption>
          </figure>
          <dl>
            <div><dt>Studio</dt><dd>{site.address}<br />{site.city}<br /><a href={site.mapUrl} target="_blank" rel="noopener noreferrer">Directions on Google Maps</a></dd></div>
            <div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${site.instagram.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer">{site.instagram}</a></dd></div>
          </dl>
        </aside>
      </div>

      <Faqs />
    </div>
  )
}
