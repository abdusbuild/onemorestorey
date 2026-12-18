import type { Metadata } from 'next'
import Link from 'next/link'
import F from '@/components/F'
import { site } from '@/lib/site'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Terms of use',
  description: 'The terms for using the onemorestorey website, run by an architecture and interior design studio in Sonipat, Haryana.',
  path: '/terms',
  noindex: true,
})

export default function Terms() {
  return (
    <article className="wrap page legal">
      <h1>Terms of use</h1>
      <p className="upd">Last updated: <F v={site.policyUpdated} /></p>

      <h2>About these terms</h2>
      <p>These terms apply to your use of this website, run by onemorestorey (<F v={site.legalName} />), {site.city}. By using the site you accept them. They do not cover any design or construction work. That is set out in a separate written agreement signed with each client.</p>

      <h2>What the site shows</h2>
      <ul>
        <li>Images labelled as 3D visualisations are computer-generated. They show the intended design and may differ from what is finally built.</li>
        <li>Photographs may have been edited for colour and exposure.</li>
        <li>Descriptions of services are general information, not an offer or a quotation. Fees, scope and timelines are agreed only in writing.</li>
      </ul>

      <h2>Copyright</h2>
      <p>All drawings, designs, visualisations, photographs, text and the onemorestorey name and logo on this site belong to onemorestorey or are used with permission. You may share a link to any page. You may not copy, download for reuse, publish or build from any design shown here without our written permission. This includes using our images to brief another architect or contractor.</p>

      <h2>Enquiries</h2>
      <p>Sending an enquiry does not create a client relationship or oblige either side to anything. We may decline any project. How we handle the details you send is explained in our <Link href="/privacy">privacy policy</Link>.</p>

      <h2>Accuracy and liability</h2>
      <p>We keep the site accurate, but we do not guarantee that it is always complete, current or available. Nothing on the site is professional advice for your own project. As far as the law allows, we are not liable for any loss caused by relying on the site&apos;s content or being unable to use it.</p>

      <h2>Links to other sites</h2>
      <p>Links to other websites are for convenience. We are not responsible for their content or their privacy practices.</p>

      <h2>Law and disputes</h2>
      <p>These terms are governed by the laws of India. Courts at {site.courts} have exclusive jurisdiction over any dispute about the site.</p>

      <h2>Contact</h2>
      <p><a href={`mailto:${site.email}`}>{site.email}</a>, <a href={site.phoneHref}>{site.phone}</a>, <F v={site.address} />, {site.city}.</p>
    </article>
  )
}
