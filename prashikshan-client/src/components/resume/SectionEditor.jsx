import { useState } from 'react';
import { ChevronDown, ChevronRight, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';

export function CollapsibleSection({ title, count, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-ink-900 hover:bg-ink-50/70 dark:text-white dark:hover:bg-ink-800/50"
      >
        <span className="flex items-center gap-2">
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          {title}
          {count !== undefined && (
            <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300">
              {count}
            </span>
          )}
        </span>
      </button>
      {open && <div className="border-t border-ink-100 p-4 space-y-4 dark:border-ink-800">{children}</div>}
    </div>
  );
}

export default function SectionEditor({ sections = {}, onChange }) {
  const personal = sections.personalInfo || {};
  const education = sections.education || [];
  const skills = sections.skills || { items: [] };
  const experience = sections.experience || [];
  const projects = sections.projects || [];
  const certifications = sections.certifications || [];
  const achievements = sections.achievements || [];
  const languages = sections.languages || [];
  const references = sections.references || { availableOnRequest: true, items: [] };

  const updatePersonal = (key, val) => {
    onChange({
      ...sections,
      personalInfo: { ...personal, [key]: val },
    });
  };

  const updateArrayItem = (sectionKey, index, patch) => {
    const arr = [...(sections[sectionKey] || [])];
    arr[index] = { ...arr[index], ...patch };
    onChange({ ...sections, [sectionKey]: arr });
  };

  const addArrayItem = (sectionKey, emptyItem) => {
    onChange({ ...sections, [sectionKey]: [...(sections[sectionKey] || []), emptyItem] });
  };

  const removeArrayItem = (sectionKey, index) => {
    const arr = (sections[sectionKey] || []).filter((_, i) => i !== index);
    onChange({ ...sections, [sectionKey]: arr });
  };

  const inputCls =
    'w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-900 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white';

  return (
    <div className="space-y-3">
      <CollapsibleSection title="1. Personal Info & Summary" defaultOpen>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input className={inputCls} placeholder="Full Name" value={personal.fullName || ''} onChange={(e) => updatePersonal('fullName', e.target.value)} />
          <input className={inputCls} placeholder="Headline (e.g. Full-Stack Developer)" value={personal.headline || ''} onChange={(e) => updatePersonal('headline', e.target.value)} />
          <input className={inputCls} placeholder="Email" value={personal.email || ''} onChange={(e) => updatePersonal('email', e.target.value)} />
          <input className={inputCls} placeholder="Phone" value={personal.phone || ''} onChange={(e) => updatePersonal('phone', e.target.value)} />
          <input className={inputCls} placeholder="Location" value={personal.location || ''} onChange={(e) => updatePersonal('location', e.target.value)} />
          <input className={inputCls} placeholder="GitHub URL" value={personal.github || ''} onChange={(e) => updatePersonal('github', e.target.value)} />
          <input className={inputCls} placeholder="LinkedIn URL" value={personal.linkedin || ''} onChange={(e) => updatePersonal('linkedin', e.target.value)} />
          <input className={inputCls} placeholder="Portfolio Website" value={personal.website || ''} onChange={(e) => updatePersonal('website', e.target.value)} />
        </div>
        <textarea
          rows={3}
          className={inputCls}
          placeholder="Professional summary..."
          value={personal.summary || ''}
          onChange={(e) => updatePersonal('summary', e.target.value)}
        />
      </CollapsibleSection>

      <CollapsibleSection title="2. Education" count={education.length}>
        {education.map((ed, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-200">Entry #{idx + 1}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => updateArrayItem('education', idx, { visible: ed.visible === false })} className="text-xs text-ink-500 hover:text-primary-600" title="Toggle visibility">
                  {ed.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" onClick={() => removeArrayItem('education', idx)} className="text-xs text-red-500 hover:text-red-700">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input className={inputCls} placeholder="Institution" value={ed.institution || ''} onChange={(e) => updateArrayItem('education', idx, { institution: e.target.value })} />
              <input className={inputCls} placeholder="Degree / Program" value={ed.degree || ''} onChange={(e) => updateArrayItem('education', idx, { degree: e.target.value })} />
              <input className={inputCls} placeholder="Years (e.g. 2022 – 2026)" value={ed.years || ''} onChange={(e) => updateArrayItem('education', idx, { years: e.target.value })} />
              <input className={inputCls} placeholder="CGPA / Percentage" value={ed.score || ''} onChange={(e) => updateArrayItem('education', idx, { score: e.target.value })} />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('education', { institution: '', degree: '', years: '', score: '', visible: true })}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
        >
          <Plus size={14} /> Add Education
        </button>
      </CollapsibleSection>

      <CollapsibleSection title="3. Skills" count={(skills.items || []).length}>
        <p className="text-[11px] text-ink-500">Comma-separated skills (drag or reorder priority by editing list order):</p>
        <textarea
          rows={2}
          className={inputCls}
          placeholder="JavaScript, TypeScript, React, Node.js, MongoDB, Docker"
          value={(skills.items || []).join(', ')}
          onChange={(e) =>
            onChange({
              ...sections,
              skills: {
                ...skills,
                items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
              },
            })
          }
        />
      </CollapsibleSection>

      <CollapsibleSection title="4. Experience" count={experience.length}>
        {experience.map((ex, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-200">{ex.role || `Role #${idx + 1}`}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => updateArrayItem('experience', idx, { visible: ex.visible === false })} className="text-xs text-ink-500">
                  {ex.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" onClick={() => removeArrayItem('experience', idx)} className="text-xs text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input className={inputCls} placeholder="Role Title" value={ex.role || ''} onChange={(e) => updateArrayItem('experience', idx, { role: e.target.value })} />
              <input className={inputCls} placeholder="Company" value={ex.company || ''} onChange={(e) => updateArrayItem('experience', idx, { company: e.target.value })} />
              <input className={inputCls} placeholder="Dates (e.g. Jan 2026 – Present)" value={ex.dates || ''} onChange={(e) => updateArrayItem('experience', idx, { dates: e.target.value })} />
              <input className={inputCls} placeholder="Location" value={ex.location || ''} onChange={(e) => updateArrayItem('experience', idx, { location: e.target.value })} />
            </div>
            <textarea
              rows={3}
              className={inputCls}
              placeholder="One bullet per line..."
              value={(ex.bullets || []).join('\n')}
              onChange={(e) =>
                updateArrayItem('experience', idx, {
                  bullets: e.target.value.split('\n').filter(Boolean),
                })
              }
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('experience', { role: '', company: '', dates: '', location: '', bullets: [], visible: true })}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
        >
          <Plus size={14} /> Add Experience
        </button>
      </CollapsibleSection>

      <CollapsibleSection title="5. Projects" count={projects.length}>
        {projects.map((pr, idx) => (
          <div key={idx} className="space-y-2 rounded-lg border border-ink-100 p-3 dark:border-ink-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-700 dark:text-ink-200">{pr.title || `Project #${idx + 1}`}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => updateArrayItem('projects', idx, { visible: pr.visible === false })} className="text-xs text-ink-500">
                  {pr.visible === false ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button type="button" onClick={() => removeArrayItem('projects', idx)} className="text-xs text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input className={inputCls} placeholder="Project Title" value={pr.title || ''} onChange={(e) => updateArrayItem('projects', idx, { title: e.target.value })} />
              <input className={inputCls} placeholder="Tech Stack" value={pr.tech || ''} onChange={(e) => updateArrayItem('projects', idx, { tech: e.target.value })} />
              <input className={inputCls} placeholder="GitHub / Repo URL" value={pr.link || ''} onChange={(e) => updateArrayItem('projects', idx, { link: e.target.value })} />
              <input className={inputCls} placeholder="Live Demo URL" value={pr.liveUrl || ''} onChange={(e) => updateArrayItem('projects', idx, { liveUrl: e.target.value })} />
            </div>
            <textarea
              rows={2}
              className={inputCls}
              placeholder="Problem & impact summary..."
              value={pr.description || ''}
              onChange={(e) => updateArrayItem('projects', idx, { description: e.target.value })}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('projects', { title: '', tech: '', description: '', link: '', liveUrl: '', visible: true })}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
        >
          <Plus size={14} /> Add Project
        </button>
      </CollapsibleSection>

      <CollapsibleSection title="6. Certifications & Achievements" count={certifications.length + achievements.length}>
        <div className="space-y-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-700 dark:text-ink-300">Certifications</p>
            {certifications.map((c, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1.5fr_1fr_0.6fr_auto]">
                <input className={inputCls} placeholder="Certification Name" value={c.name || ''} onChange={(e) => updateArrayItem('certifications', idx, { name: e.target.value })} />
                <input className={inputCls} placeholder="Issuer" value={c.issuer || ''} onChange={(e) => updateArrayItem('certifications', idx, { issuer: e.target.value })} />
                <input className={inputCls} placeholder="Year" value={c.date || ''} onChange={(e) => updateArrayItem('certifications', idx, { date: e.target.value })} />
                <button type="button" onClick={() => removeArrayItem('certifications', idx)} className="text-red-500 px-1"><Trash2 size={14} /></button>
              </div>
            ))}
            <button type="button" onClick={() => addArrayItem('certifications', { name: '', issuer: '', date: '', visible: true })} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline">
              <Plus size={14} /> Add Certification
            </button>
          </div>

          <div className="space-y-2 border-t border-ink-100 pt-3 dark:border-ink-800">
            <p className="text-xs font-semibold text-ink-700 dark:text-ink-300">Achievements</p>
            {achievements.map((a, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                <input className={inputCls} placeholder="Title / Award" value={a.title || ''} onChange={(e) => updateArrayItem('achievements', idx, { title: e.target.value })} />
                <input className={inputCls} placeholder="Description" value={a.description || ''} onChange={(e) => updateArrayItem('achievements', idx, { description: e.target.value })} />
                <button type="button" onClick={() => removeArrayItem('achievements', idx)} className="text-red-500 px-1"><Trash2 size={14} /></button>
              </div>
            ))}
            <button type="button" onClick={() => addArrayItem('achievements', { title: '', description: '', visible: true })} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline">
              <Plus size={14} /> Add Achievement
            </button>
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="7. Languages & References">
        <div className="space-y-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-700 dark:text-ink-300">Languages</p>
            {languages.map((lang, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <input className={inputCls} placeholder="Language (e.g. English, Hindi)" value={lang.name || ''} onChange={(e) => updateArrayItem('languages', idx, { name: e.target.value })} />
                <select className={inputCls} value={lang.proficiency || 'Professional'} onChange={(e) => updateArrayItem('languages', idx, { proficiency: e.target.value })}>
                  <option value="Native">Native</option>
                  <option value="Fluent">Fluent</option>
                  <option value="Professional">Professional</option>
                  <option value="Conversational">Conversational</option>
                </select>
                <button type="button" onClick={() => removeArrayItem('languages', idx)} className="text-red-500 px-1"><Trash2 size={14} /></button>
              </div>
            ))}
            <button type="button" onClick={() => addArrayItem('languages', { name: '', proficiency: 'Professional' })} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:underline">
              <Plus size={14} /> Add Language
            </button>
          </div>

          <label className="flex items-center gap-2 border-t border-ink-100 pt-3 text-xs font-medium text-ink-700 dark:border-ink-800 dark:text-ink-300">
            <input
              type="checkbox"
              checked={references.availableOnRequest !== false}
              onChange={(e) =>
                onChange({
                  ...sections,
                  references: { ...references, availableOnRequest: e.target.checked },
                })
              }
            />
            Show &ldquo;References available upon request&rdquo;
          </label>
        </div>
      </CollapsibleSection>
    </div>
  );
}
