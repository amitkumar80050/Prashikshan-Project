const APP_VERSION = '1.0.0';

const FOOTER_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Help Center', href: '/help' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Careers', href: '/careers' },
  { label: 'API Documentation', href: '/docs/api' },
];

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://linkedin.com' },
  { label: 'Twitter', href: 'https://twitter.com' },
  { label: 'GitHub', href: 'https://github.com' },
];

export default function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-white px-4 py-6 dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink-500">
          {FOOTER_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="hover:text-ink-900 dark:hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-sm text-ink-400">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.href}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="hover:text-ink-900 dark:hover:text-white"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-1 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} Prashikshan. All rights reserved.</span>
        <span>v{APP_VERSION}</span>
      </div>
    </footer>
  );
}