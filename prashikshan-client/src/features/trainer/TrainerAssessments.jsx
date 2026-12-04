import { useState } from 'react';
import { useGetMyCoursesQuery } from './trainerApi';
import CourseAssessments from './CourseAssessments';

export default function TrainerAssessments() {
  const { data, isLoading, isError, error } = useGetMyCoursesQuery({ page: 1, limit: 100 });
  const [selectedCourse, setSelectedCourse] = useState('');
  const courses = data?.items || [];

  return (
    <section>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-white">Assessments</h1>
        <p className="mt-1 text-sm text-ink-500">Create course assessments and review student results.</p>
      </header>
      {isLoading && <p className="text-ink-500">Loading courses…</p>}
      {isError && <p role="alert" className="text-sm text-red-600">{error?.data?.message || 'Could not load courses.'}</p>}
      {!isLoading && !isError && (
        <>
          <label className="mb-5 block max-w-xl">
            <span className="mb-1 block text-sm font-medium text-ink-700 dark:text-ink-300">Course</span>
            <select className="input w-full" value={selectedCourse} onChange={(event) => setSelectedCourse(event.target.value)}>
              <option value="">Select one of your courses</option>
              {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
            </select>
          </label>
          {selectedCourse
            ? <CourseAssessments courseId={selectedCourse} />
            : <p className="text-sm text-ink-500">Select a course to manage its assessments.</p>}
        </>
      )}
    </section>
  );
}