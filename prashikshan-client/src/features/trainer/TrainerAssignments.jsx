import { useState } from 'react';
import { useGetMyCoursesQuery } from './trainerApi';
import CourseAssignments from './CourseAssignments';

export default function TrainerAssignments() {
  const { data, isLoading, isError, error } = useGetMyCoursesQuery({ page: 1, limit: 100 });
  const [courseId, setCourseId] = useState('');
  const courses = data?.items || [];

  if (isLoading) return <p className="text-ink-500">Loading courses…</p>;
  if (isError) return <p role="alert" className="text-sm text-red-600">{error?.data?.message || 'Could not load courses.'}</p>;

  return (
    <section>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Assignments</h1>
        <p className="mt-1 text-sm text-ink-500">Publish deadlines and review student submissions.</p>
      </div>
      <label className="mb-5 block max-w-xl">
        <span className="mb-1 block text-sm font-medium text-ink-700 dark:text-ink-300">Course</span>
        <select className="input w-full" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
          <option value="">Select a course</option>
          {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
        </select>
      </label>
      {courseId ? <CourseAssignments courseId={courseId} /> : <p className="text-sm text-ink-500">Select one of your courses to manage assignments.</p>}
    </section>
  );
}
