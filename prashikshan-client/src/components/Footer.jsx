import { ShieldCheck, Github, Linkedin, Twitter } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const APP_VERSION = '1.0.0';

const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com', icon: Github },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/amit-kumar-a12137335?utm_source=share_via&utm_content=profile&utm_medium=member_android', icon: Linkedin },
  { label: 'X', href: 'https://x.com/AmitKum34193662', icon: Twitter },
];

export default function Footer() {
  const { t } = useLanguage();

  const navColumns = [
    {
      titleKey: 'footer.columns.platform',
      defaultTitle: 'Platform',
      links: [
        { key: 'footer.links.about', defaultLabel: 'About Prashikshan', href: '/about' },
        { key: 'footer.links.features', defaultLabel: 'Platform Features', href: '/features' },
        { key: 'footer.links.howItWorks', defaultLabel: 'How It Works', href: '/how-it-works' },
        { key: 'footer.links.opportunities', defaultLabel: 'Explore Opportunities', href: '/opportunities' },
        { key: 'footer.links.verifyCertificate', defaultLabel: 'Verify Certificate', href: '/verify-certificate' },
        { key: 'footer.links.apiDocs', defaultLabel: 'API Documentation', href: '/docs/api' },
      ],
    },
    {
      titleKey: 'footer.columns.resources',
      defaultTitle: 'Resources',
      links: [
        { key: 'footer.links.help', defaultLabel: 'Help Center', href: '/help' },
        { key: 'footer.links.faq', defaultLabel: 'FAQ', href: '/faq' },
        { key: 'footer.links.contact', defaultLabel: 'Contact Support', href: '/contact' },
        { key: 'footer.links.careers', defaultLabel: 'Careers', href: '/careers' },
        { key: 'footer.links.events', defaultLabel: 'Events & Webinars', href: '/events' },
        { key: 'footer.links.alumni', defaultLabel: 'Alumni Network', href: '/alumni' },
      ],
    },
    {
      titleKey: 'footer.columns.governance',
      defaultTitle: 'Governance',
      links: [
        { key: 'footer.links.privacy', defaultLabel: 'Privacy Policy', href: '/privacy' },
        { key: 'footer.links.terms', defaultLabel: 'Terms of Service', href: '/terms' },
        { key: 'footer.links.accessibility', defaultLabel: 'Accessibility Statement', href: '/accessibility' },
        { key: 'footer.links.security', defaultLabel: 'Data Security & Trust', href: '/security' },
        { key: 'footer.links.cookies', defaultLabel: 'Cookie Preferences', href: '/cookies' },
      ],
    },
  ];

  return (
    <footer className="border-t border-ink-200 bg-white/90 px-4 py-10 backdrop-blur-md dark:border-ink-800 dark:bg-ink-900/90 sm:px-6 lg:px-8 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Top Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Mission Statement (2 cols on lg) */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 via-indigo-600 to-accent-600 font-display text-base font-bold text-white shadow-md shadow-primary-500/20">
                P
              </span>
              <div className="flex flex-col">
                <span className="font-display text-base font-extrabold tracking-tight text-ink-900 dark:text-white">
                  Prashikshan
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                  National Academia–Industry Interface
                </span>
              </div>
            </div>

            <p className="max-w-md text-xs leading-relaxed text-ink-600 dark:text-ink-300">
              {t(
                'footer.mission',
                'Prashikshan connects students, academic institutions, and industry enterprises through verified internships, hands-on corporate projects, automated campus drives, and AI career guidance.'
              )}
            </p>

            {/* Live System Operational Status Beacon */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-full border border-ink-200 bg-ink-50/70 px-3 py-1 text-xs text-ink-700 dark:border-ink-700 dark:bg-ink-800/60 dark:text-ink-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="font-medium text-[11px]">{t('footer.operational', 'All Systems Operational')}</span>
                <span className="text-ink-300 dark:text-ink-600">·</span>
                <span className="font-mono text-[11px] text-ink-500 dark:text-ink-400">v{APP_VERSION}</span>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-1.5 text-ink-500 dark:text-ink-400">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Visit Prashikshan on ${item.label}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:hover:bg-ink-800 dark:hover:text-white"
                    >
                      <Icon size={16} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Navigation Columns */}
          {navColumns.map((col) => (
            <div key={col.titleKey} className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-900 dark:text-white">
                {t(col.titleKey, col.defaultTitle)}
              </p>
              <ul className="space-y-2 text-xs">
                {col.links.map((link) => (
                  <li key={link.key}>
                    <a
                      href={link.href}
                      className="text-ink-600 transition hover:text-primary-600 hover:underline dark:text-ink-400 dark:hover:text-primary-300"
                    >
                      {t(link.key, link.defaultLabel)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar: Copyright & Compliance */}
        <div className="mt-8 flex flex-col gap-3 border-t border-ink-100 pt-5 text-[11px] text-ink-500 dark:border-ink-800 dark:text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Prashikshan — Academia–Industry Interface Platform. Ministry of Education & Skill Development. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
            <span>ISO 27001 Certified & WCAG 2.1 AA Compliant Enterprise Platform</span>
          </p>
        </div>
      </div>
    </footer>
  );
}