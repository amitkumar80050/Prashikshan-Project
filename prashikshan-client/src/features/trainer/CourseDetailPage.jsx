import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, PlayCircle } from 'lucide-react';
import {
  useGetCourseQuery,
  useAddModuleMutation,
  useAddVideoMutation,
  useUpdateCourseMutation,
} from './trainerApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import CourseAssessments from './CourseAssessments';
import CourseAssignments from './CourseAssignments';

const TABS = ['Content', 'Assessments', 'Assignments'];

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const { data: course, isLoading } = useGetCourseQuery(courseId);
  const [updateCourse] = useUpdateCourseMutation();
  const [addModule, { isLoading: isAddingModule }] = useAddModuleMutation();
  const [addVideo, { isLoading: isAddingVideo }] = useAddVideoMutation();

  const [activeTab, setActiveTab] = useState('Content');
  const [moduleModalOpen, setModuleModalOpen] = useState(false);
  const [moduleTitle, setModuleTitle] = useState('');
  const [videoModalModuleId, setVideoModalModuleId] = useState(null);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  if (isLoading) return <p className="text-ink-500">Loading course…</p>;
  if (!course) return null;

  const handleAddModule = async (e) => {
    e.preventDefault();
    await addModule({ courseId, title: moduleTitle }).unwrap();
    setModuleTitle('');
    setModuleModalOpen(false);
  };

  const handleAddVideo = async (e) => {
    e.preventDefault();
    await addVideo({ courseId, moduleId: videoModalModuleId, title: videoTitle, url: videoUrl }).unwrap();
    setVideoTitle('');
    setVideoUrl('');
    setVideoModalModuleId(null);
  };

  const togglePublish = () => {
    updateCourse({ courseId, status: course.status === 'published' ? 'draft' : 'published' });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">{course.title}</h1>
          <p className="mt-1 text-sm text-ink-500">{course.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={course.status} />
          <Button variant="outline" onClick={togglePublish}>
            {course.status === 'published' ? 'Unpublish' : 'Publish'}
          </Button>
        </div>
      </div>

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
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="accent" onClick={() => setModuleModalOpen(true)}>
              <Plus size={16} /> Add module
            </Button>
          </div>

          {course.modules.map((courseModule) => (
            <div key={courseModule._id} className="rounded-card border border-ink-100 bg-paper p-5 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-ink-900">{courseModule.title}</h3>
                <Button variant="ghost" onClick={() => setVideoModalModuleId(courseModule._id)}>
                  <Plus size={14} /> Add video
                </Button>
              </div>
              <div className="space-y-2">
                {courseModule.videos.map((video) => (
                  <div key={video._id} className="flex flex-wrap items-center gap-2 text-sm text-ink-700 dark:text-ink-300">
                    <PlayCircle size={16} className="text-ink-400" />
                    {video.url ? <a href={video.url} target="_blank" rel="noreferrer" className="underline">{video.title}</a> : video.title}
                    {video.durationSec ? <span className="text-ink-400">· {Math.round(video.durationSec / 60)} min</span> : null}
                  </div>
                ))}
                {courseModule.videos.length === 0 && <p className="text-sm text-ink-300">No videos yet.</p>}
              </div>
            </div>
          ))}
          {course.modules.length === 0 && <p className="text-ink-500">No modules yet — add one to get started.</p>}
        </div>
      )}

      {activeTab === 'Assessments' && <CourseAssessments courseId={courseId} />}
      {activeTab === 'Assignments' && <CourseAssignments courseId={courseId} />}

      <Modal open={moduleModalOpen} onClose={() => setModuleModalOpen(false)} title="Add module">
        <form onSubmit={handleAddModule} className="space-y-4">
          <input
            value={moduleTitle}
            onChange={(e) => setModuleTitle(e.target.value)}
            placeholder="Module title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isAddingModule}>
            {isAddingModule ? 'Adding…' : 'Add module'}
          </Button>
        </form>
      </Modal>

      <Modal open={!!videoModalModuleId} onClose={() => setVideoModalModuleId(null)} title="Add video">
        <form onSubmit={handleAddVideo} className="space-y-4">
          <input
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            placeholder="Video title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Video URL"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isAddingVideo}>
            {isAddingVideo ? 'Adding…' : 'Add video'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}