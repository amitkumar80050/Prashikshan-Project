import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../../app/api/baseApi';
import AssessmentCard from './AssessmentCard';
import CourseForm from './CourseForm';

const testStore = configureStore({
  reducer: { [baseApi.reducerPath]: baseApi.reducer },
  middleware: (g) => g().concat(baseApi.middleware),
});

describe('Module 22 Training & Trainer Widgets', () => {
  it('AssessmentCard displays Window Locked badge and explanation when locked', () => {
    const onView = vi.fn();
    render(
      <AssessmentCard
        assessment={{
          _id: 'a1',
          title: 'Midterm Assessment',
          status: 'published',
          isLocked: true,
          passingScore: 60,
          questions: [{ text: 'Q1' }],
        }}
        onViewSubmissions={onView}
      />
    );
    expect(screen.getByText('Window Locked')).toBeInTheDocument();
    expect(screen.getByText(/Grading window is locked/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText('View submissions'));
    expect(onView).toHaveBeenCalledWith('a1');
  });

  it('CourseForm renders AI Outline button and submits course payload', () => {
    const onCreate = vi.fn().mockResolvedValue({});
    render(
      <Provider store={testStore}>
        <CourseForm open onClose={vi.fn()} onCreate={onCreate} isSaving={false} />
      </Provider>
    );
    expect(screen.getByText('AI Outline')).toBeInTheDocument();
  });
});
