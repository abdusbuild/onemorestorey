import { faqs, hasPlaceholder } from '@/lib/faqs'

// Highlights [bracketed] placeholders inside an answer.
function Answer({ text }: { text: string }) {
  return (
    <p>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith('[') ? <span key={i} className="fill">{part}</span> : part,
      )}
    </p>
  )
}

// Line drawing: a two-storey house with one more storey being lifted on by a crane.
function Illustration() {
  const mast = Array.from({ length: 17 }, (_, i) => `${i % 2 ? 274 : 262},${240 - i * 14}`).join(' ')
  return (
    <svg className="faqart" viewBox="0 0 320 250" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g stroke="var(--ink)">
        <path d="M10 240h300" />
        {/* ground floor */}
        <path d="M60 160h170M70 160v80M220 160v80" />
        <rect x="130" y="195" width="30" height="45" />
        <rect x="85" y="182" width="30" height="24" />
        <rect x="175" y="182" width="30" height="24" />
        {/* first floor */}
        <path d="M60 90h170M70 90v70M220 90v70" />
        <rect x="85" y="108" width="30" height="32" />
        <rect x="130" y="108" width="30" height="32" />
        <rect x="175" y="108" width="30" height="32" />
        {/* crane */}
        <path d="M262 240V14M274 240V14M150 14h160M262 14l6-12 6 12M268 2L150 14M268 2l42 12" />
        <polyline points={mast} />
        <path d="M200 14v14" />
      </g>
      {/* the added storey */}
      <g stroke="var(--acc)">
        <path d="M70 90V50h150v40" strokeDasharray="5 5" />
        <path d="M85 62h30v18H85zM130 62h30v18h-30zM175 62h30v18h-30z" strokeDasharray="3 4" />
        <rect x="180" y="28" width="40" height="6" fill="var(--acc)" />
      </g>
    </svg>
  )
}

function Chevron() {
  return (
    <svg className="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export default function Faqs() {
  // Only finished answers go into structured data.
  const done = faqs.filter(([, a]) => !hasPlaceholder(a))
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: done.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  return (
    <section className="faqs" aria-labelledby="faqs-h">
      {done.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      )}
      <div className="intro">
        <h2 id="faqs-h">Things people ask us</h2>
        <Illustration />
      </div>
      <div className="list">
        {faqs.map(([q, a]) => (
          <details key={q} name="faqs">
            <summary>{q}<Chevron /></summary>
            <Answer text={a} />
          </details>
        ))}
      </div>
    </section>
  )
}
