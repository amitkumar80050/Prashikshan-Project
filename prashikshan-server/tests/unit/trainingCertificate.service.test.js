jest.mock('../../src/models/TrainingCertificate', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));
jest.mock('../../src/models/Course', () => ({
  findById: jest.fn(),
}));
jest.mock('../../src/models/Student', () => ({
  findById: jest.fn(),
  findOne: jest.fn(),
}));
jest.mock('../../src/modules/notifications/notification.service', () => ({
  create: jest.fn(),
}));
jest.mock('../../src/utils/certificateGenerator', () => ({
  issueCertificate: jest.fn(),
}));
jest.mock('../../src/config/env', () => ({ clientUrl: 'https://prashikshan.example' }));

const TrainingCertificate = require('../../src/models/TrainingCertificate');
const Course = require('../../src/models/Course');
const Student = require('../../src/models/Student');
const notificationService = require('../../src/modules/notifications/notification.service');
const certificateGenerator = require('../../src/utils/certificateGenerator');
const trainingCertificateService = require('../../src/modules/training-certificates/trainingCertificate.service');

describe('training certificate service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('generates and stores a PDF certificate when course completion is issued', async () => {
    const studentId = 'student-profile-id';
    const courseId = 'course-id';
    const issuedAt = new Date('2026-08-22T07:36:39.665Z');
    const certificate = { certificateNumber: 'PRASH-LMS-2026-AB12CD34', issuedAt, pdfUrl: 'https://cdn.example/certificate.pdf' };

    TrainingCertificate.findOne.mockResolvedValue(null);
    Student.findById.mockReturnValue({
      select: jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          enrollmentNumber: 'STUDENT-001',
          user: { _id: 'user-id', firstName: 'Ada', lastName: 'Lovelace' },
        }),
      }),
    });
    Course.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({ title: 'Modern Web Development' }),
    });
    certificateGenerator.issueCertificate.mockResolvedValue(certificate);
    TrainingCertificate.create.mockResolvedValue(certificate);

    await trainingCertificateService.issueForCompletion(studentId, courseId, 'batch-id');

    expect(certificateGenerator.issueCertificate).toHaveBeenCalledWith(expect.objectContaining({
      studentName: 'Ada Lovelace',
      title: 'Modern Web Development',
      type: 'course',
      clientUrl: 'https://prashikshan.example',
      certificateNumber: expect.stringMatching(/^PRASH-LMS-2026-/),
    }));
    expect(TrainingCertificate.create).toHaveBeenCalledWith({
      studentId,
      courseId,
      batchId: 'batch-id',
      certificateNumber: certificate.certificateNumber,
      issuedAt,
      pdfUrl: certificate.pdfUrl,
    });
    expect(notificationService.create).toHaveBeenCalledWith(expect.objectContaining({
      recipient: 'user-id',
      type: 'certificate_issued',
    }));
  });

  it('resolves legacy certificates that stored a User ID instead of a Student ID', async () => {
    const student = {
      _id: 'student-profile-id',
      enrollmentNumber: 'STUDENT-001',
      user: { firstName: 'Ada', lastName: 'Lovelace' },
    };
    TrainingCertificate.findOne.mockReturnValue({
      select: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue({
            certificateNumber: 'TRAIN-2026-WEB-001',
            studentId: 'legacy-user-id',
            courseId: { title: 'Modern Web Development' },
          }),
        }),
      }),
    });
    Student.findById.mockReturnValue({
      select: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(null) }),
      }),
    });
    Student.findOne.mockReturnValue({
      select: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue(student) }),
      }),
    });

    const result = await trainingCertificateService.verifyByCertificateNumber('TRAIN-2026-WEB-001');

    expect(result.studentId).toEqual(student);
  });
});
