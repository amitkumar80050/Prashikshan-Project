import { useState } from 'react';
import { FileText, TrendingUp, Compass, Mic, Sparkles, MessageCircle } from 'lucide-react';
import ResumeAnalyzer from './ResumeAnalyzer';
import SkillGapAnalysis from './SkillGapAnalysis';
import CareerGuidance from './CareerGuidance';
import InterviewSimulator from './InterviewSimulator';
import Recommendations from './Recommendations';
import AiCareerAssistant from './AiCareerAssistant';

const TOOLS = [
  { key: 'resume', label: 'Resume Analyzer', icon: FileText },
  { key: 'skillgap', label: 'Skill Gap', icon: TrendingUp },
  { key: 'assistant', label: 'AI Career Assistant', icon: MessageCircle },
  { key: 'career', label: 'Career Guidance', icon: Compass },
  { key: 'interview', label: 'Interview Simulator', icon: Mic },
  { key: 'recommendations', label: 'Recommendations', icon: Sparkles },
];

export default function AiHubPage() {
  const [activeTool, setActiveTool] = useState('resume');

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <h1 className="font-display text-2xl font-semibold text-ink-900">AI Career Tools</h1>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {TOOLS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTool(key)}
            className={`flex flex-col items-center gap-2 rounded-card border p-4 text-center text-sm transition-colors ${
              activeTool === key
                ? 'border-ink-900 bg-ink-900 text-paper'
                : 'border-ink-100 bg-paper text-ink-700 hover:border-ink-300'
            }`}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-card border border-ink-100 bg-paper p-6 shadow-card">
        {activeTool === 'resume' && <ResumeAnalyzer />}
        {activeTool === 'skillgap' && <SkillGapAnalysis />}
        {activeTool === 'assistant' && <AiCareerAssistant />}
        {activeTool === 'career' && <CareerGuidance />}
        {activeTool === 'interview' && <InterviewSimulator />}
        {activeTool === 'recommendations' && <Recommendations />}
      </div>
    </div>
  );
}