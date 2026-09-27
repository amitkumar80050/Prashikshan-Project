const Student = require('../../models/Student');
const Job = require('../../models/Job');
const Internship = require('../../models/Internship');
const Mentor = require('../../models/Mentor');
const Project = require('../../models/Project');
const InterviewSession = require('../../models/InterviewSession');
const AiChatMessage = require('../../models/AiChatMessage');
const ApiError = require('../../shared/ApiError');
const { generateText, generateJson } = require('../../utils/aiClient');
const { extractResumeText } = require('../../utils/resumeParser');
const { rankCandidate } = require('../../utils/aiRanking'); // from Phase 13

// ---- Resume Analyzer -------------------------------------------------------

exports.analyzeResume = async (studentId, targetRole) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');
  if (!student.resumeUrl) throw ApiError.badRequest('No resume uploaded yet');

  const resumeText = await extractResumeText(student.resumeUrl);

  const prompt = `You are a career coach reviewing a student's resume for the role "${targetRole || 'a general internship/job'}".
Resume text:
"""
${resumeText || `(Could not extract text — known skills: ${(student.skills || []).join(', ')})`}
"""
Return JSON: { "atsScore": 0-100, "strengths": string[], "weaknesses": string[], "suggestions": string[] }`;

  const aiResult = await generateJson(prompt);
  if (aiResult) return aiResult;

  // Heuristic fallback when no AI provider is configured
  const skillCount = (student.skills || []).length;
  return {
    atsScore: Math.min(50 + skillCount * 5, 90),
    strengths: skillCount ? [`Lists ${skillCount} skills`] : [],
    weaknesses: resumeText ? [] : ['Resume text could not be read — ensure it is a text-based PDF'],
    suggestions: ['Add measurable achievements (numbers, outcomes) to each experience entry', 'Tailor listed skills to the target role'],
  };
};

// ---- Skill Gap Analysis ----------------------------------------------------

exports.skillGapAnalysis = async (studentId, targetType, targetId) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');

  const Target = targetType === 'Job' ? Job : Internship;
  const target = await Target.findById(targetId);
  if (!target) throw ApiError.notFound(`${targetType} not found`);

  const { aiRankScore, aiRankDetails } = rankCandidate(target, student);

  const prompt = `A student has these skills: ${(student.skills || []).join(', ') || 'none listed'}.
The role "${target.title}" requires: ${(target.skillsRequired || []).join(', ') || 'not specified'}.
Missing skills: ${aiRankDetails.missingSkills.join(', ') || 'none'}.
Suggest a short learning plan (3-5 steps) to close these gaps. Return JSON: { "learningPlan": string[] }`;

  const aiResult = await generateJson(prompt);

  return {
    matchScore: aiRankScore,
    matchedSkills: aiRankDetails.matchedSkills,
    missingSkills: aiRankDetails.missingSkills,
    learningPlan: aiResult?.learningPlan || aiRankDetails.missingSkills.map((s) => `Learn the fundamentals of ${s}`),
  };
};

// ---- Career Guidance --------------------------------------------------------

exports.careerGuidance = async (studentId, interests = [], preferredIndustries = []) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');

  const prompt = `A ${student.department || ''} student, year ${student.year || 'N/A'}, CGPA ${student.cgpa || 'N/A'},
with skills: ${(student.skills || []).join(', ') || 'none listed'}.
Interests: ${interests.join(', ') || 'not specified'}. Preferred industries: ${preferredIndustries.join(', ') || 'not specified'}.
Suggest 2-3 realistic career paths, and for each: a one-line rationale and 3 next skills to learn.
Return JSON: { "paths": [{ "title": string, "rationale": string, "skillsToLearn": string[] }] }`;

  const aiResult = await generateJson(prompt);
  if (aiResult) return aiResult;

  return {
    paths: [
      {
        title: `${student.department || 'Software'} Engineer`,
        rationale: 'Aligned with your current department and coursework.',
        skillsToLearn: ['Data structures & algorithms', 'Git & collaborative workflows', 'A modern web framework'],
      },
    ],
  };
};

// ---- Interview Simulator ----------------------------------------------------

exports.startInterview = async (studentId, targetRole, difficulty = 'medium') => {
  const prompt = `You are conducting a ${difficulty} mock interview for the role "${targetRole}".
Ask exactly one opening interview question. Return only the question text, no preamble.`;

  const question = (await generateText(prompt, { maxTokens: 150 })) ||
    `Tell me about a project you're proud of that relates to ${targetRole}.`;

  return InterviewSession.create({
    studentId,
    targetRole,
    difficulty,
    rounds: [{ question }],
  });
};

exports.answerInterview = async (sessionId, studentId, answer) => {
  const session = await InterviewSession.findOne({ _id: sessionId, studentId });
  if (!session) throw ApiError.notFound('Interview session not found');
  if (session.status === 'completed') throw ApiError.badRequest('This interview session has already ended');

  const currentRound = session.rounds[session.rounds.length - 1];
  currentRound.answer = answer;

  const feedbackPrompt = `Role: ${session.targetRole}. Difficulty: ${session.difficulty}.
Question: "${currentRound.question}"
Candidate's answer: "${answer}"
Give brief constructive feedback (2-3 sentences) and a score from 0-10.
Return JSON: { "feedback": string, "score": number, "nextQuestion": string | null }
Set nextQuestion to null if this was a good place to end the interview after ${session.rounds.length} question(s), otherwise provide the next question.`;

  const aiResult = await generateJson(feedbackPrompt);

  if (aiResult) {
    currentRound.feedback = aiResult.feedback;
    currentRound.score = aiResult.score;

    if (aiResult.nextQuestion && session.rounds.length < 5) {
      session.rounds.push({ question: aiResult.nextQuestion });
    } else {
      session.status = 'completed';
      const scores = session.rounds.filter((r) => r.score != null).map((r) => r.score);
      session.overallScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
      session.summary = `Completed ${session.rounds.length} question(s) for ${session.targetRole}.`;
    }
  } else {
    // Heuristic fallback: end after 3 rounds with a neutral score
    currentRound.feedback = 'Thanks for your answer — consider adding specific examples and measurable outcomes.';
    currentRound.score = 6;
    if (session.rounds.length < 3) {
      session.rounds.push({ question: `Can you elaborate further on your experience relevant to ${session.targetRole}?` });
    } else {
      session.status = 'completed';
      session.overallScore = 6;
      session.summary = `Completed ${session.rounds.length} question(s) for ${session.targetRole}.`;
    }
  }

  await session.save();
  return session;
};

exports.getInterviewSession = async (sessionId, studentId) => {
  const session = await InterviewSession.findOne({ _id: sessionId, studentId });
  if (!session) throw ApiError.notFound('Interview session not found');
  return session;
};

// ---- Recommendations --------------------------------------------------------

async function rankAndSort(targets, student, limit) {
  const ranked = targets.map((target) => ({
    target,
    ...rankCandidate(target, student),
  }));
  return ranked.sort((a, b) => b.aiRankScore - a.aiRankScore).slice(0, limit);
}

exports.recommendInternships = async (studentId, limit = 5) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');
  const openInternships = await Internship.find({ status: 'open' }).limit(100);
  return rankAndSort(openInternships, student, limit);
};

exports.recommendJobs = async (studentId, limit = 5) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');
  const openJobs = await Job.find({ status: 'open' }).limit(100);
  return rankAndSort(openJobs, student, limit);
};

exports.recommendMentors = async (studentId, limit = 5) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');

  const mentors = await Mentor.find().populate('userId', 'name avatarUrl');
  const studentSkills = (student.skills || []).map((s) => s.toLowerCase());

  const ranked = mentors.map((mentor) => {
    const expertise = (mentor.expertise || []).map((e) => e.toLowerCase());
    const overlap = expertise.filter((e) => studentSkills.includes(e));
    return { mentor, matchScore: expertise.length ? Math.round((overlap.length / expertise.length) * 100) : 0, matchedExpertise: overlap };
  });

  return ranked.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit);
};

exports.recommendProjects = async (studentId, limit = 5) => {
  const student = await Student.findById(studentId);
  if (!student) throw ApiError.notFound('Student profile not found');

  const projects = await Project.find({ status: 'active' }).populate('mentorId', 'expertise');
  const studentSkills = (student.skills || []).map((s) => s.toLowerCase());

  const ranked = projects.map((project) => {
    const mentorExpertise = (project.mentorId?.expertise || []).map((e) => e.toLowerCase());
    const overlap = mentorExpertise.filter((e) => studentSkills.includes(e));
    const openSlot = !project.teamMemberIds?.some((id) => id.toString() === studentId);
    return {
      project,
      matchScore: mentorExpertise.length ? Math.round((overlap.length / mentorExpertise.length) * 100) : 30,
      hasOpenSlot: openSlot,
    };
  });

  return ranked
    .filter((r) => r.hasOpenSlot)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
};

// ---- AI Chatbot --------------------------------------------------------------

exports.chat = async (userId, message) => {
  await AiChatMessage.create({ userId, role: 'user', content: message });

  const recentHistory = await AiChatMessage.find({ userId }).sort('-createdAt').limit(10);
  const historyText = recentHistory
    .reverse()
    .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`)
    .join('\n');

  const prompt = `You are the Prashikshan platform assistant, helping students navigate internships, jobs, courses, and career questions.
Conversation so far:
${historyText}

Respond helpfully and concisely as the Assistant.`;

  const reply = (await generateText(prompt, { maxTokens: 400 })) ||
    "I'm having trouble reaching the AI service right now — please try again in a moment, or check the Help Center for common questions.";

  await AiChatMessage.create({ userId, role: 'assistant', content: reply });

  return { reply };
};

exports.getChatHistory = async (userId, limit = 50) => {
  return AiChatMessage.find({ userId }).sort('createdAt').limit(limit);
};