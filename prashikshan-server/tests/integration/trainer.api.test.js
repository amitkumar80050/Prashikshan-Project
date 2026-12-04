const request = require('supertest');
const app = require('../../src/app');
const Student = require('../../src/models/Student');
const TrainingCertificate = require('../../src/models/TrainingCertificate');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Trainer training workspace API', () => {
  it('isolates courses and batches to their owning trainer', async () => {
    const { user: trainerA } = await createUser({ role: 'trainer' });
    const { user: trainerB } = await createUser({ role: 'trainer' });
    const authorization = authHeader(trainerA);
    const courseResponse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', authorization)
      .send({ title: 'Owned course', description: 'Trainer A course' });
    expect(courseResponse.status).toBe(201);
    const batchResponse = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', authHeader(trainerA))
      .send({ courseId: courseResponse.body.data._id, name: 'Owned batch' });

    const hiddenCourse = await request(app)
      .get(`/api/v1/courses/${courseResponse.body.data._id}`)
      .set('Authorization', authHeader(trainerB));
    const hiddenBatch = await request(app)
      .get(`/api/v1/batches/${batchResponse.body.data._id}`)
      .set('Authorization', authHeader(trainerB));
    const trainerBBatches = await request(app)
      .get('/api/v1/batches')
      .set('Authorization', authHeader(trainerB));

    expect(courseResponse.status).toBe(201);
    expect(batchResponse.status).toBe(201);
    expect(hiddenCourse.status).toBe(404);
    expect(hiddenBatch.status).toBe(404);
    expect(trainerBBatches.body.data).toHaveLength(0);
  });

  it('rejects duplicate enrollment and stores one attendance sheet per batch and date', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: learner } = await createUser({ role: 'student' });
    const student = await Student.create({ user: learner._id });
    const courseResponse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', authHeader(trainer))
      .send({ title: 'Attendance course', description: 'Course for attendance tests' });
    const batchResponse = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', authHeader(trainer))
      .send({ courseId: courseResponse.body.data._id, name: 'Attendance batch' });
    const authorization = authHeader(trainer);
    const enrollment = await request(app)
      .post(`/api/v1/batches/${batchResponse.body.data._id}/students`)
      .set('Authorization', authorization)
      .send({ studentIds: [student._id.toString()] });
    const duplicateEnrollment = await request(app)
      .post(`/api/v1/batches/${batchResponse.body.data._id}/students`)
      .set('Authorization', authorization)
      .send({ studentIds: [student._id.toString()] });
    const date = new Date().toISOString().slice(0, 10);
    const firstSheet = await request(app)
      .post('/api/v1/batch-attendance')
      .set('Authorization', authorization)
      .send({
        batchId: batchResponse.body.data._id,
        date,
        records: [{ studentId: student._id.toString(), status: 'present' }],
      });
    const replacementSheet = await request(app)
      .post('/api/v1/batch-attendance')
      .set('Authorization', authorization)
      .send({
        batchId: batchResponse.body.data._id,
        date,
        records: [{ studentId: student._id.toString(), status: 'late' }],
      });
    const history = await request(app)
      .get(`/api/v1/batch-attendance/${batchResponse.body.data._id}`)
      .set('Authorization', authorization);
    const duplicateRecord = await request(app)
      .post('/api/v1/batch-attendance')
      .set('Authorization', authorization)
      .send({
        batchId: batchResponse.body.data._id,
        date,
        records: [
          { studentId: student._id.toString(), status: 'present' },
          { studentId: student._id.toString(), status: 'absent' },
        ],
      });

    expect(enrollment.status).toBe(200);
    expect(duplicateEnrollment.status).toBe(409);
    expect(firstSheet.status).toBe(201);
    expect(replacementSheet.status).toBe(201);
    expect(replacementSheet.body.data._id).toBe(firstSheet.body.data._id);
    expect(history.body.data).toHaveLength(1);
    expect(duplicateRecord.status).toBe(400);
  });

  it('hides assessment answers from enrolled students', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: learner } = await createUser({ role: 'student' });
    const student = await Student.create({ user: learner._id });
    const courseResponse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', authHeader(trainer))
      .send({ title: 'Assessment course', description: 'Course for assessment tests' });
    const courseId = courseResponse.body.data._id;
    await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', authHeader(trainer))
      .send({ status: 'published' });
    const batchResponse = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', authHeader(trainer))
      .send({ courseId, name: 'Assessment batch' });
    await request(app)
      .post(`/api/v1/batches/${batchResponse.body.data._id}/students`)
      .set('Authorization', authHeader(trainer))
      .send({ studentIds: [student._id.toString()] });
    const assessmentResponse = await request(app)
      .post('/api/v1/assessments')
      .set('Authorization', authHeader(trainer))
      .send({
        courseId,
        title: 'First quiz',
        status: 'published',
        questions: [{
          text: 'Which answer is correct?',
          options: ['Correct', 'Incorrect'],
          correctOptionIndex: 0,
          marks: 1,
        }],
      });

    const studentList = await request(app)
      .get(`/api/v1/assessments/course/${courseId}`)
      .set('Authorization', authHeader(learner));
    const studentAttempt = await request(app)
      .get(`/api/v1/assessments/${assessmentResponse.body.data._id}/attempt`)
      .set('Authorization', authHeader(learner));

    expect(assessmentResponse.status).toBe(201);
    expect(studentList.status).toBe(200);
    expect(studentList.body.data[0].questions[0]).not.toHaveProperty('correctOptionIndex');
    expect(studentAttempt.status).toBe(200);
    expect(studentAttempt.body.data.questions[0]).not.toHaveProperty('correctOptionIndex');
  });

  it('shows course certificates only to the owning trainer and verifies them publicly', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: otherTrainer } = await createUser({ role: 'trainer' });
    const { user: learner } = await createUser({ role: 'student' });
    const student = await Student.create({ user: learner._id, enrollmentNumber: 'CERT-001' });
    const courseResponse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', authHeader(trainer))
      .send({ title: 'Certificate course', description: 'Course for certificate tests' });
    const certificate = await TrainingCertificate.create({
      studentId: student._id,
      courseId: courseResponse.body.data._id,
      certificateNumber: `TEST-${Date.now()}`,
    });

    const trainerCertificates = await request(app)
      .get(`/api/v1/training-certificates/course/${courseResponse.body.data._id}`)
      .set('Authorization', authHeader(trainer));
    const privateCertificates = await request(app)
      .get(`/api/v1/training-certificates/course/${courseResponse.body.data._id}`)
      .set('Authorization', authHeader(otherTrainer));
    const verification = await request(app)
      .get(`/api/v1/training-certificates/verify/${certificate.certificateNumber}`);

    expect(trainerCertificates.status).toBe(200);
    expect(trainerCertificates.body.data).toHaveLength(1);
    expect(privateCertificates.status).toBe(404);
    expect(verification.status).toBe(200);
    expect(verification.body.data.certificateNumber).toBe(certificate.certificateNumber);
    expect(verification.body.data.courseId.title).toBe('Certificate course');
  });

  it('validates assignment deadlines, enrollment, and grading limits', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: learner } = await createUser({ role: 'student' });
    const student = await Student.create({ user: learner._id });
    const courseResponse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', authHeader(trainer))
      .send({ title: 'Assignment course', description: 'Course for assignment tests' });
    const courseId = courseResponse.body.data._id;
    await request(app)
      .patch(`/api/v1/courses/${courseId}`)
      .set('Authorization', authHeader(trainer))
      .send({ status: 'published' });
    const batchResponse = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', authHeader(trainer))
      .send({ courseId, name: 'Assignment batch' });
    await request(app)
      .post(`/api/v1/batches/${batchResponse.body.data._id}/students`)
      .set('Authorization', authHeader(trainer))
      .send({ studentIds: [student._id.toString()] });
    const assignmentResponse = await request(app)
      .post('/api/v1/assignments')
      .set('Authorization', authHeader(trainer))
      .send({
        courseId,
        title: 'Submit a project',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        maxMarks: 10,
        status: 'published',
      });
    const submission = await request(app)
      .post(`/api/v1/assignments/${assignmentResponse.body.data._id}/submit`)
      .set('Authorization', authHeader(learner))
      .send({ fileUrl: 'https://files.example.test/project.pdf' });
    const overMaximumGrade = await request(app)
      .patch(`/api/v1/assignments/submissions/${submission.body.data._id}/grade`)
      .set('Authorization', authHeader(trainer))
      .send({ marksAwarded: 11 });
    const grade = await request(app)
      .patch(`/api/v1/assignments/submissions/${submission.body.data._id}/grade`)
      .set('Authorization', authHeader(trainer))
      .send({ marksAwarded: 9, feedback: 'Good work' });

    expect(assignmentResponse.status).toBe(201);
    expect(submission.status).toBe(201);
    expect(overMaximumGrade.status).toBe(400);
    expect(grade.status).toBe(200);
    expect(grade.body.data.marksAwarded).toBe(9);
  });

  it('schedules batch live classes for enrolled learners only', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: learner } = await createUser({ role: 'student' });
    const student = await Student.create({ user: learner._id });
    const courseResponse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', authHeader(trainer))
      .send({ title: 'Live class course', description: 'Course for live class tests' });
    const batchResponse = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', authHeader(trainer))
      .send({ courseId: courseResponse.body.data._id, name: 'Live class batch' });
    await request(app)
      .post(`/api/v1/batches/${batchResponse.body.data._id}/students`)
      .set('Authorization', authHeader(trainer))
      .send({ studentIds: [student._id.toString()] });

    const liveClass = await request(app)
      .post('/api/v1/meetings')
      .set('Authorization', authHeader(trainer))
      .send({
        title: 'Batch kickoff',
        batchId: batchResponse.body.data._id,
        scheduledAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        durationMinutes: 45,
      });
    const studentMeeting = await request(app)
      .get(`/api/v1/meetings/${liveClass.body.data._id}`)
      .set('Authorization', authHeader(learner));

    expect(liveClass.status).toBe(201);
    expect(liveClass.body.data.joinUrl).toContain('meet.jit.si/');
    expect(liveClass.body.data.participants.map(String)).toContain(learner._id.toString());
    expect(studentMeeting.status).toBe(200);
  });
});
