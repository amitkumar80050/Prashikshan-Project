import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PlayCircle, CheckCircle2, Circle } from 'lucide-react';
import { useGetCourseQuery, useMarkVideoWatchedMutation } from './learningApi';
import StudentAssessments from './StudentAssessments';
import StudentAssignments from './StudentAssignments';

const TABS = ['Content', 'Assessments', 'Assignments'];

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const { data: course, isLoading } = useGetCourseQuery(courseId);
  const [markVideoWatched] = useMarkVideoWatchedMutation();
  const [activeTab, setActiveTab] = useState('Content');
  const [activeVideo, setActiveVideo] = useState(null);

  if (isLoading) return <p className="text-ink-500">Loading course…</p>;
  if (!course) return null;

  const allVideos = course.modules.flatMap((m) => m.videos.map((v) => ({ ...v, moduleTitle: m.title })));
  const currentVideo = activeVideo || allVideos[0];

  const handleWatched = (videoId) => {
    markVideoWatched({ courseId, videoId });
  };

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink-900">{course.title}</h1>
      <p className="mb-6 text-sm text-ink-500">{course.description}</p>

      <div className="mb-6 flex gap-1 border-b border-ink-100">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === tab ? 'border-b-2 border-ink-900 text-ink-900' : 'text-ink-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Content' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {currentVideo ? (
              <div>
                <div className="mb-3 aspect-video overflow-hidden rounded-card bg-ink-900">
                  <iframe
                    key={currentVideo._id}
                    src={currentVideo.url}
                    title={currentVideo.title}
                    className="h-full w-full"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                  />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-ink-900">{currentVideo.title}</h3>
                  <button
                    type="button"
                    onClick={() => handleWatched(currentVideo._id)}
                    className="flex items-center gap-1 text-sm text-teal-600 hover:underline"
                  >
                    <CheckCircle2 size={16} /> Mark as watched
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-ink-500">No videos in this course yet.</p>
            )}
          </div>

          <div className="space-y-4">
            {course.modules.map((courseModule) => (
              <div key={courseModule._id} className="rounded-card border border-ink-100 bg-paper p-4 shadow-card">
                <h4 className="mb-2 text-sm font-semibold text-ink-700">{courseModule.title}</h4>
                <div className="space-y-1">
                  {courseModule.videos.map((video) => (
                    <button
                      key={video._id}
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      className={`flex w-full items-center gap-2 rounded-card px-2 py-1.5 text-left text-sm ${
                        currentVideo?._id === video._id ? 'bg-ink-50 text-ink-900' : 'text-ink-500 hover:bg-ink-50'
                      }`}
                    >
                      <PlayCircle size={14} />
                      {video.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Assessments' && <StudentAssessments courseId={courseId} />}
      {activeTab === 'Assignments' && <StudentAssignments courseId={courseId} />}
    </div>
  );
}