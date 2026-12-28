export type ProjectCategory = 'websites' | 'applications';

export interface PortfolioProject {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  imageHeight: number;
  externalLink: string;
  tag: string;
  category: ProjectCategory;
  status?: 'Product prototype' | 'Product MVP';
  points: string[];
}

export const portfolioProjects: PortfolioProject[] = [
  {
    title: 'Dyu Solar',
    description: 'Solar EPC website with service information and feasibility enquiries.',
    image: '/customized/dyu-solar-showcase.webp',
    imageAlt: 'Dyu Solar navy and gold website displayed on a laptop and phone against a solar installation backdrop',
    imageHeight: 1000,
    externalLink: 'https://dyusolar.com/',
    tag: 'Solar energy',
    category: 'websites',
    points: ['Commercial and utility-scale solar EPC service information.', 'Project feasibility and enquiry calls to action.', 'Responsive desktop and mobile presentation.']
  },
  {
    title: 'University Updates',
    description: 'Exam results and notifications portal.',
    image: '/customized/university-updates-showcase.webp',
    imageAlt: 'University Updates education portal shown on a laptop and phone with lime green branding',
    imageHeight: 1000,
    externalLink: 'https://universityupdates.co.in/',
    tag: 'Education portal',
    category: 'websites',
    points: ['Education news, exam results and university notifications.', 'Organised categories for student information and academic resources.', 'Search-oriented portal designed for students.']
  },
  {
    title: 'Vinayak Jyotish',
    description: 'Hindi astrology and cultural platform.',
    image: '/customized/vinayak-jyotish-showcase.webp',
    imageAlt: 'Vinayak Jyotish Hindi website mockup on a laptop and phone with saffron cultural styling',
    imageHeight: 1000,
    externalLink: 'https://vinayakjyotish.org/',
    tag: 'Astrology & culture',
    category: 'websites',
    points: ['Hindi-language presentation for an astrology and cultural organisation.', 'Cultural events and organisation information.', 'Branded desktop and mobile showcase based on the project preview.']
  },
  {
    title: 'CYCLEN',
    description: 'Bicycle ecommerce storefront with a bold, adventure-led visual identity.',
    image: '/customized/cyclen-showcase.webp',
    imageAlt: 'CYCLEN orange mountain-bike ecommerce website shown on a laptop and phone',
    imageHeight: 1000,
    externalLink: 'https://cycle-website-sage.vercel.app/',
    tag: 'Ecommerce',
    category: 'websites',
    points: ['Cycling product and model catalogue.', 'Adventure-led product storytelling with a shopping interface.', 'Responsive web storefront showcase.']
  },
  {
    title: 'RTOShield',
    description: 'Ecommerce operations dashboard prototype for return-to-origin insights and order management.',
    image: '/customized/rtoshield-showcase.webp',
    imageAlt: 'RTOShield product prototype with zero-value RTO analytics, order management and risk dashboard',
    imageHeight: 1000,
    externalLink: 'https://admin-system-neon.vercel.app/',
    tag: 'SaaS dashboard',
    category: 'applications',
    status: 'Product prototype',
    points: ['Dashboard interfaces for orders, RTO metrics and courier analysis.', 'Delivery speed, risk overview and cashflow views.', 'Product prototype; backend availability and production results are not represented.']
  },
  {
    title: 'CareerVerse AI',
    description: 'AI recruiting platform MVP for candidate search, resume parsing and hiring workflows.',
    image: '/customized/careerverse-ai-showcase.webp',
    imageAlt: 'CareerVerse AI recruiting workspace MVP concept mockup with candidate search and recruiter tools',
    imageHeight: 1000,
    externalLink: 'https://careerverse-ai-gold.vercel.app/',
    tag: 'AI recruiting',
    category: 'applications',
    status: 'Product MVP',
    points: ['Recruiter and candidate-facing experience with hiring workflow concepts.', 'Interfaces for AI search, resume parsing, interviews and candidate scoring.', 'MVP visual showcase; production functionality and performance are not claimed.']
  },
  {
    title: 'Pratham Agenda News',
    description: 'Hindi digital news portal featuring categories, latest stories and local news.',
    image: '/customized/pratham-agenda-news-showcase.webp',
    imageAlt: 'Pratham Agenda News red and black Hindi editorial website illustrated on laptop and mobile screens',
    imageHeight: 1000,
    externalLink: 'https://prathamagendanews.com/',
    tag: 'Digital publishing',
    category: 'websites',
    points: ['Hindi news masthead, category navigation and latest-news listings.', 'City and state coverage, search and themed news sections.', 'Responsive editorial design showcase.']
  }
];
