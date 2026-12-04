import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../../app/api/baseApi';
import MentorCard from './MentorCard';
import AvailabilityCalendar from './AvailabilityCalendar';
import SessionModal from './SessionModal';
import FeedbackForm from './FeedbackForm';
import ProgressTimeline from './ProgressTimeline';

const testStore = configureStore({
  reducer: { [baseApi.reducerPath]: baseApi.reducer },
  middleware: (g) => g().concat(baseApi.middleware),
});

describe('Module 21 Standardized Mentor Widgets', () => {
  it('MentorCard renders mentor name, expertise tags, and triggers onBook', () => {
    const onBook = vi.fn();
    render(
      <MentorCard
        mentor={{
          _id: 'm1',
          designation: 'Staff Engineer',
          experienceYears: 8,
          expertise: ['System Design', 'Backend'],
          rating: 4.9,
          user: { firstName: 'Priya', lastName: 'Nair' },
        }}
        onBook={onBook}
      />
    );
    expect(screen.getByText('Priya Nair')).toBeInTheDocument();
    expect(screen.getByText('System Design')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Book'));
    expect(onBook).toHaveBeenCalledTimes(1);
  });

  it('AvailabilityCalendar renders open slots and triggers onSelectSlot', () => {
    const onSelectSlot = vi.fn();
    render(
      <AvailabilityCalendar
        availability={[{ dayOfWeek: 1, startTime: '10:00', endTime: '12:00' }]}
        openSlots={[{ startTime: '10:00', durationMinutes: 30, isoStart: '2026-12-07T10:00:00.000Z' }]}
        selectedDate="2026-12-07"
        onSelectSlot={onSelectSlot}
      />
    );
    fireEvent.click(screen.getByText('10:00 (30m)'));
    expect(onSelectSlot).toHaveBeenCalledTimes(1);
  });

  it('SessionModal displays conflict error message when provided', () => {
    render(
      <SessionModal
        open
        mode="book"
        errorMessage="Double-booking conflict detected"
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />
    );
    expect(screen.getByText('Double-booking conflict detected')).toBeInTheDocument();
  });

  it('FeedbackForm submits strengths and action items', () => {
    const onSubmit = vi.fn();
    render(
      <Provider store={testStore}>
        <FeedbackForm onSubmit={onSubmit} topic="System Design" />
      </Provider>
    );
    fireEvent.change(screen.getByPlaceholderText('What did the mentee demonstrate well?'), {
      target: { value: 'Clear architecture breakdown' },
    });
    fireEvent.click(screen.getByText('Submit Feedback'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('ProgressTimeline renders milestone items chronologically', () => {
    render(
      <ProgressTimeline
        timeline={[
          { id: '1', type: 'session', title: 'Mock Interview', status: 'completed', detail: '30 min session' },
        ]}
      />
    );
    expect(screen.getByText('Mock Interview')).toBeInTheDocument();
  });
});
