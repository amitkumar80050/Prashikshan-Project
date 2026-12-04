import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';

export default function ResumePreview({ sections = {}, templateId = 'modern' }) {
  const p = sections.personalInfo || {};
  const education = (sections.education || []).filter((e) => e.visible !== false);
  const skills = [
    ...(sections.skills?.languages || []),
    ...(sections.skills?.frameworks || []),
    ...(sections.skills?.tools || []),
    ...(sections.skills?.softSkills || []),
    ...(sections.skills?.items || []),
  ].filter(Boolean);
  const experience = (sections.experience || []).filter((e) => e.visible !== false);
  const projects = (sections.projects || []).filter((pr) => pr.visible !== false);
  const certifications = (sections.certifications || []).filter((c) => c.visible !== false);
  const achievements = (sections.achievements || []).filter((a) => a.visible !== false);
  const languages = sections.languages || [];
  const references = sections.references || { availableOnRequest: true };

  const accentBar = {
    modern: 'border-t-4 border-indigo-600',
    classic: 'border-t-4 border-slate-900 font-serif',
    technical: 'border-t-4 border-teal-600',
    minimalist: 'border-t border-neutral-300',
  }[templateId] || 'border-t-4 border-indigo-600';

  const headingColor = {
    modern: 'text-indigo-700 border-indigo-200',
    classic: 'text-slate-900 border-slate-300',
    technical: 'text-teal-700 border-teal-200',
    minimalist: 'text-neutral-800 border-neutral-200',
  }[templateId] || 'text-indigo-700 border-indigo-200';

  return (
    <div
      id="resume-preview-canvas"
      className={`mx-auto w-full max-w-[794px] rounded-xl bg-white p-7 sm:p-9 text-slate-800 shadow-lg ${accentBar}`}
    >
      {/* Header */}
      <header className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {p.fullName || 'Your Name'}
        </h1>
        {p.headline && <p className="mt-0.5 text-sm font-medium text-indigo-600">{p.headline}</p>}

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          {p.email && (
            <span className="inline-flex items-center gap-1">
              <Mail size={12} /> {p.email}
            </span>
          )}
          {p.phone && (
            <span className="inline-flex items-center gap-1">
              <Phone size={12} /> {p.phone}
            </span>
          )}
          {p.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} /> {p.location}
            </span>
          )}
        </div>

        {(p.linkedin || p.github || p.website) && (
          <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-blue-600">
            {p.linkedin && (
              <a href={p.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                LinkedIn <ExternalLink size={10} />
              </a>
            )}
            {p.github && (
              <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                GitHub <ExternalLink size={10} />
              </a>
            )}
            {p.website && (
              <a href={p.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                Portfolio <ExternalLink size={10} />
              </a>
            )}
          </div>
        )}
      </header>

      <div className="mt-4 space-y-4 text-xs leading-relaxed">
        {p.summary && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Professional Summary
            </h2>
            <p className="mt-2 text-slate-700">{p.summary}</p>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Education
            </h2>
            <div className="mt-2 space-y-2">
              {education.map((ed, i) => (
                <div key={i} className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{ed.institution}</p>
                    <p className="text-slate-600">{ed.degree}</p>
                  </div>
                  <div className="text-right text-slate-500">
                    <p>{ed.years}</p>
                    {ed.score && <p className="font-medium text-slate-700">{ed.score}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Skills
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {skills.map((skill, i) => (
                <span key={i} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-800">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {experience.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Experience
            </h2>
            <div className="mt-2 space-y-3">
              {experience.map((ex, i) => (
                <div key={i}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-semibold text-slate-900">
                      {ex.role} {ex.company ? `— ${ex.company}` : ''}
                    </p>
                    <span className="text-slate-500">{ex.dates}</span>
                  </div>
                  {(ex.bullets || []).length > 0 && (
                    <ul className="mt-1 list-disc list-inside space-y-0.5 text-slate-700">
                      {ex.bullets.map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Projects
            </h2>
            <div className="mt-2 space-y-2.5">
              {projects.map((pr, i) => (
                <div key={i}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">{pr.title}</p>
                    {pr.link && (
                      <a href={pr.link} target="_blank" rel="noreferrer" className="text-[11px] text-blue-600 hover:underline">
                        View Repo
                      </a>
                    )}
                  </div>
                  {pr.tech && <p className="text-[11px] font-medium text-indigo-600">{pr.tech}</p>}
                  {pr.description && <p className="mt-0.5 text-slate-700">{pr.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Certifications
            </h2>
            <ul className="mt-2 list-disc list-inside space-y-1 text-slate-700">
              {certifications.map((c, i) => (
                <li key={i}>{[c.name, c.issuer, c.date].filter(Boolean).join(' — ')}</li>
              ))}
            </ul>
          </section>
        )}

        {achievements.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Achievements
            </h2>
            <ul className="mt-2 list-disc list-inside space-y-1 text-slate-700">
              {achievements.map((a, i) => (
                <li key={i}>
                  <span className="font-semibold">{a.title}</span>
                  {a.description ? ` — ${a.description}` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}

        {languages.length > 0 && (
          <section>
            <h2 className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${headingColor}`}>
              Languages
            </h2>
            <p className="mt-2 text-slate-700">
              {languages.map((l) => `${l.name} (${l.proficiency})`).join('  ·  ')}
            </p>
          </section>
        )}

        {references.availableOnRequest && (
          <section className="pt-1 text-[11px] italic text-slate-500">
            References available upon request.
          </section>
        )}
      </div>
    </div>
  );
}
