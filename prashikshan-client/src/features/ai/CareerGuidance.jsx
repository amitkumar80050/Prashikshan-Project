import { useState } from 'react';
import { Compass } from 'lucide-react';
import { useCareerGuidanceMutation } from './aiApi';
import Button from '../../components/Button';

export default function CareerGuidance() {
  const [interests, setInterests] = useState('');
  const [industries, setIndustries] = useState('');
  const [careerGuidance, { data, isLoading }] = useCareerGuidanceMutation();

  const handleSubmit = (e) => {
    e.preventDefault();
    careerGuidance({
      interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
      preferredIndustries: industries.split(',').map((s) => s.trim()).filter(Boolean),
    });
  };

  const paths = data?.data?.paths || [];

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold text-ink-900">Career Guidance</h2>
      <p className="mb-4 text-sm text-ink-500">Get personalized career path suggestions based on your profile.</p>

      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        <input
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          placeholder="Interests (comma separated, e.g. AI, web development)"
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <input
          value={industries}
          onChange={(e) => setIndustries(e.target.value)}
          placeholder="Preferred industries (comma separated)"
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <Button type="submit" variant="accent" disabled={isLoading}>
          {isLoading ? 'Generating…' : 'Get guidance'}
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {paths.map((path, i) => (
          <div key={i} className="rounded-card border border-ink-100 p-4 shadow-card">
            <div className="mb-2 flex items-center gap-2 text-amber-600">
              <Compass size={16} />
              <h3 className="font-display text-base font-semibold text-ink-900">{path.title}</h3>
            </div>
            <p className="mb-3 text-sm text-ink-500">{path.rationale}</p>
            <div className="flex flex-wrap gap-2">
              {path.skillsToLearn.map((skill) => (
                <span key={skill} className="rounded-full bg-ink-50 px-2.5 py-0.5 text-xs text-ink-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}