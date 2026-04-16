import React from 'react';

// --- MOCK DEPENDENCIES (For standalone component functionality) ---
interface LinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
}

const Link: React.FC<LinkProps> = ({ to, children, className }) => {
  return (
    <a href={to} className={className}>
      {children}
    </a>
  );
};

// --- FOOTER INTERFACES AND DATA ---

interface FooterSection {
  title: string;
  links: Array<{
    label: string;
    href: string;
    external?: boolean;
  }>;
}

const footerSections: FooterSection[] = [
  {
    title: 'Learn',
    links: [
      { label: 'Courses', href: '/courses' },
      { label: 'Dialects', href: '/dialects' },
      { label: 'Tutoring', href: '/tutoring' },
      { label: 'Practice', href: '/practice' },
      { label: 'Progress', href: '/progress' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', href: '/help' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Community', href: '/community' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Partners', href: '/partners' },
      { label: 'Affiliates', href: '/affiliates' },
    ],
  },
  // The 'Legal' section is now a standard link group, ensuring it flows into the main grid area.
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'Refund Policy', href: '/refunds' },
    ],
  },
];

const socialLinks = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: 'Twitter',
    href: 'https://twitter.com',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.621 5.367 11.988 11.988 11.988s11.987-5.367 11.987-11.988C24.004 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.332-1.297C4.229 14.804 3.76 13.675 3.76 12.4c0-1.297.49-2.448 1.297-3.332C5.944 8.181 7.073 7.712 8.348 7.712c1.297 0 2.448.49 3.332 1.297.887.887 1.356 2.016 1.356 3.291 0 1.297-.49 2.448-1.297 3.332-.887.887-2.016 1.356-3.291 1.356zm7.83-9.305c-.326 0-.652-.163-.978-.326-.326-.326-.489-.652-.489-1.03 0-.326.163-.652.326-.978.326-.326.652-.489 1.03-.489.326 0 .652.163.978.326.326-.326.489-.652.489-1.03 0 .326-.163.652-.326.978-.326.326-.652.489-1.03.489zm-3.291 11.618c-2.773 0-5.058-2.285-5.058-5.058s2.285-5.058 5.058-5.058 5.058 2.285 5.058 5.058-2.285 5.058-5.058 5.058z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.418 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.56.419-7.814.419-7.814.419s-6.255 0-7.814-.419a2.505 2.505 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.417-4.814a2.507 2.507 0 0 1 1.768-1.768C5.744 5 11.998 5 11.998 5s6.255 0 7.814.418ZM15.194 12 10 15V9l5.194 3Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
];

// --- FOOTER COMPONENT ---

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-inner">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/*
          GRID: We use lg:grid-cols-5:
          1 column for Brand (Logo + Description + Social)
          4 columns for Link Sections (Learn, Support, Company, Legal)
          This places the 4 link sections side-by-side with the brand block.
        */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-12 text-left">

          {/* Brand Section - Takes 1 column on large screens */}
          <div className="col-span-1 lg:col-span-1">
            <Link to="/" className="flex items-center space-x-3 mb-4 group justify-start">
              {/* Arabic part of logo */}
              <div className="text-2xl font-bold text-brand-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                لهجة
              </div>

              {/* English part of logo & tag line */}
              <div className="hidden sm:block">
                <div className="text-2xl font-bold text-white">
                  Dialect
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Master Arabic Dialects
                </div>
              </div>
            </Link>

            <p className="text-slate-300 mb-8 max-w-md text-sm">
              Experience the future of Arabic learning with our AI-powered platform.
            </p>

            {/* Social Links */}
            <div>
              <h4 className="text-base font-semibold mb-4 text-white text-left">Follow Us</h4>
              <div className="flex space-x-4 justify-start">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-all duration-200 hover:scale-110"
                    aria-label={`Follow us on ${social.name}`}
                  >
                    <div className="text-slate-400 group-hover:text-brand-400 transition-colors duration-200">
                      {social.icon}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Sections (Learn, Support, Company, Legal) - Each takes 1 column on large screens */}
          {footerSections.map((section) => (
            <div key={section.title} className="col-span-1">
              <h4 className="text-base font-semibold mb-6 text-white relative">
                {section.title}
                {/* Decorative underline */}
                <div className="absolute -bottom-2 left-0 w-6 h-0.5 bg-brand-400 rounded-full"></div>
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-300 hover:text-brand-400 transition-colors duration-200 text-sm flex items-center group"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className="text-slate-300 hover:text-brand-400 transition-colors duration-200 text-sm block"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-700 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">

            <p className="text-slate-400 text-sm">
              © {currentYear} Lahja. All rights reserved. | Powered by AI
            </p>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors duration-200 group flex items-center space-x-2"
              aria-label="Back to top"
            >
              <span className="text-xs text-slate-400 group-hover:text-brand-400 hidden sm:inline">Back to Top</span>
              <svg
                className="w-4 h-4 text-slate-400 group-hover:text-brand-400 transition-colors duration-200"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;