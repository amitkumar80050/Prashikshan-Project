import { useState } from 'react';
import { Mic, Send } from 'lucide-react';
import { useStartInterviewMutation, useAnswerInterviewMutation } from './aiApi';
import Button from '../../components/Button';

export default function InterviewSimulator() {
  const [targetRole, setTargetRole] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [answer, setAnswer] = useState('');

  const [startInterview, { data: startData, isLoading: isStarting }] = useStartInterviewMutation();
  const [answerInterview, { data: answerData, isLoading: isAnswering }] = useAnswerInterviewMutation();

  const session = answerData?.data || startData?.data;

  const handleStart = async (e) => {
    e.preventDefault();
    await startInterview({ targetRole, difficulty });
  };

  const handleAnswer = async (e) => {
    e.preventDefault();
    await answerInterview({ sessionId: session._id, answer });
    setAnswer('');
  };

  if (!session) {
    return (
      <div>
        <h2 className="mb-1 font-display text-lg font-semibold text-ink-900">Interview Simulator</h2>
        <p className="mb-4 text-sm text-ink-500">Practice a mock interview with AI-generated questions and feedback.</p>

        <form onSubmit={handleStart} className="space-y-3">
          <input
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target role (e.g. Backend Developer Intern)"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <Button type="submit" variant="accent" disabled={isStarting}>
            <Mic size={16} /> {isStarting ? 'Starting…' : 'Start mock interview'}
          </Button>
        </form>
      </div>
    );
  }

  const currentRound = session.rounds[session.rounds.length - 1];
  const previousRounds = session.rounds.slice(0, -1);

  return (
    <div>
      <h2 className="mb-4 font-display text-lg font-semibold text-ink-900">
        Mock interview: {session.targetRole}
      </h2>

      <div className="mb-4 space-y-3">
        {previousRounds.map((round, i) => (
          <div key={i} className="rounded-card bg-ink-50 p-3 text-sm">
            <p className="font-medium text-ink-900">Q: {round.question}</p>
            <p className="mt-1 text-ink-700">A: {round.answer}</p>
            {round.feedback && <p className="mt-2 text-teal-600">Feedback: {round.feedback} (Score: {round.score}/10)</p>}
          </div>
        ))}
      </div>

      {session.status === 'completed' ? (
        <div className="rounded-card border border-teal-100 bg-teal-100/40 p-5 text-center">
          <p className="font-display text-3xl font-semibold text-teal-600">{session.overallScore}/10</p>
          <p className="mt-1 text-sm text-ink-700">{session.summary}</p>
        </div>
      ) : (
        <div className="rounded-card border border-ink-100 p-4 shadow-card">
          <p className="mb-3 font-medium text-ink-900">{currentRound.question}</p>
          <form onSubmit={handleAnswer} className="space-y-3">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
              placeholder="Type your answer…"
              required
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            />
            <Button type="submit" variant="accent" disabled={isAnswering}>
              <Send size={16} /> {isAnswering ? 'Submitting…' : 'Submit answer'}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}