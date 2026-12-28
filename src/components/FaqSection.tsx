import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'What does Techverse AI build?',
    answer: 'We build websites, web and mobile apps, ecommerce stores, SaaS products, and AI software for businesses.'
  },
  {
    question: 'Do you work with startups and established businesses?',
    answer: 'Yes. We work with startups shaping a first product and businesses improving an existing one.'
  },
  {
    question: 'How much does a custom web app cost?',
    answer: 'The cost depends on the features, integrations, and scope. We discuss your requirements first, then provide a project proposal.'
  },
  {
    question: 'How long does a prebuilt project take?',
    answer: 'Our prebuilt offering targets delivery in 48–72 hours for branding and content changes. We confirm the scope and delivery date before work begins.'
  },
  {
    question: 'Will I receive the source code?',
    answer: 'Yes. We provide the completed source code when the project is delivered.'
  },
  {
    question: 'Which technologies do you use?',
    answer: 'Our stack includes React, Next.js, Node.js, Python, Supabase, PostgreSQL, Shopify, and AWS. We choose the tools around the project.'
  }
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer }
    }))
  };

  return (
    <section id="faq" className="border-t border-gray-100 bg-[#fafafa] py-16 sm:py-24" style={{ fontFamily: 'Matter, sans-serif' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <div>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-gray-950 sm:text-5xl">Frequently asked questions</h2>

        </div>

        <div className="mt-9 sm:mt-12 border-t border-gray-300">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            const buttonId = `faq-question-${index}`;
            const panelId = `faq-answer-${index}`;
            return (
              <div key={faq.question} className="border-b border-gray-300">
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="relative flex w-full items-center justify-center gap-5 py-5 px-10 text-center text-base font-medium leading-snug text-gray-900 transition-colors hover:text-blue-700 focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:py-6 sm:text-lg"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={20} aria-hidden="true" className={`absolute right-3 shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-blue-600' : 'text-gray-500'}`} />
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} aria-hidden={!open} data-open={open} className="motion-accordion">
                  <div><p className="pb-5 px-8 pt-1 text-center text-sm leading-relaxed text-gray-600 sm:pb-6 sm:text-base">{faq.answer}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
