import { useState } from 'react';
import { X } from 'lucide-react';
import { useAddSkillMutation, useRemoveSkillMutation } from '../studentApi';

const LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function SkillsSection({ skills }) {
  const [addSkill] = useAddSkillMutation();
  const [removeSkill] = useRemoveSkillMutation();
  const [name, setName] = useState('');
  const [level, setLevel] = useState('beginner');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addSkill({ name, level }).unwrap();
    setName('');
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {skills.length === 0 && <p className="text-sm text-ink-400">No skills added yet.</p>}
        {skills.map((s) => (
          <span key={s._id} className="flex items-center gap-1.5 rounded-full border border-ink-100 px-3 py-1.5 text-xs dark:border-ink-800">
            {s.name} <span className="capitalize text-ink-400">· {s.level}</span>
            <button onClick={() => removeSkill(s._id)} aria-label="Remove skill">
              <X size={12} />
            </button>
          </span>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex max-w-md gap-2">
        <input placeholder="Skill name" value={name} onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <select value={level} onChange={(e) => setLevel(e.target.value)}
          className="rounded-card border border-ink-100 px-3 py-2 text-sm capitalize dark:border-ink-800 dark:bg-ink-900">
          {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <button type="submit" className="rounded-card bg-ink-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-ink-900">
          Add
        </button>
      </form>
    </div>
  );
}