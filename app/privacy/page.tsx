import type { Metadata } from 'next'
import Link from 'next/link'
import F from '@/components/F'
import { site } from '@/lib/site'
import { pageMeta } from '@/lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Privacy policy',
  description: 'How onemorestorey collects, uses and protects personal data under the DPDP Act, 2023.',
  path: '/privacy',
  noindex: true,
})

export default function Privacy() {
  return (
    <article className="wrap page legal">
      <h1>Privacy policy</h1>
      <p className="upd">Last updated: <F v={site.policyUpdated} /></p>

      <h2>Who we are</h2>
      <p>This website is run by onemorestorey (<F v={site.legalName} />), an architecture and interior design studio at <F v={site.address} />, {site.city}, India. For this policy, onemorestorey is the &ldquo;Data Fiduciary&rdquo; under India&apos;s Digital Personal Data Protection Act, 2023: we decide why and how your personal data is used.</p>

      <h2>What we collect, and why</h2>
      <p>We only collect what you give us yourself. We do not buy data, and we do not use advertising or tracking cookies.</p>
      <table>
        <thead><tr><th>What</th><th>Why we use it</th></tr></thead>
        <tbody>
          <tr><td>Name and phone number</td><td>To call or message you back about your enquiry.</td></tr>
          <tr><td>City, project type and the project details you write</td><td>To understand the project and tell you whether and how we can help, and to prepare a fee proposal if you ask for one.</td></tr>
          <tr><td>Anything else you send us by email, phone or WhatsApp</td><td>To reply to you and, if you hire us, to carry out the project.</td></tr>
        </tbody>
      </table>
      <p>We use your enquiry details only to respond to that enquiry. We will not add you to a mailing list or send you marketing unless you separately ask us to.</p>

      <h2>Your consent</h2>
      <p>We use your details only after you tick the consent box on the enquiry form. You can withdraw that consent at any time by writing to <a href={`mailto:${site.email}`}>{site.email}</a> or messaging <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{site.phone}</a> on WhatsApp. Withdrawing is as easy as giving consent. Once you withdraw, we stop using your details and delete them, unless the law requires us to keep them. Anything we did with your details before you withdrew remains lawful.</p>
      <p>If you become a client, we also keep the information needed to deliver the project, such as site details, drawings and invoices, under our contract with you and as tax and building records require.</p>

      <h2>Who we share it with</h2>
      <p>We do not sell or rent your personal data. We share it only when needed:</p>
      <ul>
        <li>with service providers that run this website, our email and our file storage for us: <F v={site.serviceProviders} />. They act only on our instructions;</li>
        <li>with consultants working on your project, such as structural or services engineers, if you become a client and only as much as the work needs;</li>
        <li>with authorities when the law requires it.</li>
      </ul>
      <p>Some of these providers may store data outside India. Where they do, it stays under contracts that protect it, and we do not send data to any country the Government of India has restricted.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Enquiries that do not become projects: deleted {site.enquiryRetention} after our last contact with you, or sooner if you ask.</li>
        <li>Client project records: kept for as long as tax, contract and building rules require, which can be several years after the project ends.</li>
      </ul>

      <h2>Your rights</h2>
      <p>Under the DPDP Act you can ask us to:</p>
      <ul>
        <li>tell you what personal data we hold about you, what we do with it, and who we have shared it with;</li>
        <li>correct, complete or update it;</li>
        <li>erase it, when it is no longer needed or you withdraw consent;</li>
        <li>let someone you nominate exercise these rights for you if you die or become unable to.</li>
      </ul>
      <p>Write to the contact below. We will confirm who you are and reply within 90 days, and usually much sooner.</p>

      <h2>Keeping it safe</h2>
      <p>We keep enquiry and client data in password-protected accounts that only studio staff can open, and we give our service providers only what they need. If a breach ever affects your data, we will tell you and the Data Protection Board of India without delay, explaining what happened and what we are doing about it.</p>

      <h2>Children</h2>
      <p>This site is meant for adults planning a building or interior project. We do not knowingly collect data from anyone under 18. If you think a child has sent us their details, tell us and we will delete them.</p>

      <h2>Cookies and logs</h2>
      <p>This site sets no cookies and loads no third-party trackers or fonts. Like any website, our hosting provider keeps short-lived server logs, including IP addresses, to keep the site secure and working.</p>

      <h2>Questions and complaints</h2>
      <p>Contact for privacy questions: <F v={site.privacyContact} />, onemorestorey, <F v={site.address} />. Email: <a href={`mailto:${site.email}`}>{site.email}</a>. Phone and WhatsApp: <a href={site.phoneHref}>{site.phone}</a>.</p>
      <p>If we don&apos;t resolve your complaint, you can complain to the Data Protection Board of India through its online portal.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date at the top. If a change affects how we use data you have already given us, we will tell you directly. See also our <Link href="/terms">terms of use</Link>.</p>
    </article>
  )
}
