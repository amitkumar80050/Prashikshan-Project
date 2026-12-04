const batchService = require('../../src/modules/batches/batch.service');
const { createUser } = require('../factories');
const Batch = require('../../src/models/Batch');
const Course = require('../../src/models/Course');
const Student = require('../../src/models/Student');
const User = require('../../src/models/User');

describe('batch.service student search', () => {
  it('returns matching eligible student profiles without enrolled students', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: eligibleUser } = await createUser({
      role: 'student',
      firstName: 'Jordan',
      lastName: 'Eligible',
    });
    const { user: enrolledUser } = await createUser({
      role: 'student',
      firstName: 'Jordan',
      lastName: 'Enrolled',
    });
    const eligibleStudent = await Student.create({
      user: eligibleUser._id,
      enrollmentNumber: 'JORDAN-001',
    });
    const enrolledStudent = await Student.create({
      user: enrolledUser._id,
      enrollmentNumber: 'JORDAN-002',
    });
    const course = await Course.create({ trainerId: trainer._id, title: 'Student search course' });
    const batch = await Batch.create({
      trainerId: trainer._id,
      courseId: course._id,
      name: 'Student search batch',
      studentIds: [enrolledStudent._id],
    });

    const results = await batchService.listAvailableStudents(batch._id, 'jordan', trainer);

    expect(await User.findById(eligibleUser._id)).not.toBeNull();
    expect(await Student.findById(eligibleStudent._id)).not.toBeNull();
    expect(results.map((student) => String(student._id))).toEqual([String(eligibleStudent._id)]);
    expect(results[0].user.firstName).toBe('Jordan');
  });

  it('does not expose student search for another trainer’s batch', async () => {
    const { user: trainer } = await createUser({ role: 'trainer' });
    const { user: otherTrainer } = await createUser({ role: 'trainer' });
    const course = await Course.create({ trainerId: trainer._id, title: 'Private batch course' });
    const batch = await Batch.create({
      trainerId: trainer._id,
      courseId: course._id,
      name: 'Private batch',
    });

    await expect(
      batchService.listAvailableStudents(batch._id, 'student', otherTrainer)
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
