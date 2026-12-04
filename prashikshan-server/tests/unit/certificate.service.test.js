jest.mock('../../src/models/Certificate');
jest.mock('../../src/models/Student');
jest.mock('../../src/models/User');
jest.mock('../../src/modules/notifications/notification.service');
jest.mock('qrcode', () => ({
  toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,mockQrCodeDataUrl'),
}));

const crypto = require('crypto');
const Certificate = require('../../src/models/Certificate');
const Student = require('../../src/models/Student');
const User = require('../../src/models/User');
const notificationService = require('../../src/modules/notifications/notification.service');
const certificateService = require('../../src/modules/certificates/certificate.service');

describe('Certificate Service - Module 26 Certification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('issueCertificate', () => {
    it('issues a course certificate with unique verifiable ID, QR code, and integrity hash', async () => {
      const mockUser = {
        _id: 'user-101',
        firstName: 'Rahul',
        lastName: 'Sharma',
        email: 'rahul.sharma@example.com',
      };
      const mockStudent = {
        _id: 'student-202',
        user: mockUser,
        enrollmentNumber: 'ENR-2026-001',
      };

      Student.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockStudent),
      });

      const fakeCert = {
        _id: 'cert-999',
        certificateNumber: 'PRASH-CRS-2026-AB1234',
        type: 'course_completion',
        title: 'Full Stack MERN Architecture',
        issuer: 'Prof. Ananya Sen',
        recipientName: 'Rahul Sharma',
        recipientEmail: 'rahul.sharma@example.com',
        integrityHash: 'abc123integrityhash',
        qrCodeDataUrl: 'data:image/png;base64,mockQrCodeDataUrl',
        issuedAt: new Date(),
      };

      Certificate.create.mockResolvedValue(fakeCert);
      notificationService.create.mockResolvedValue({});

      const result = await certificateService.issueCertificate({
        student: 'student-202',
        type: 'course_completion',
        title: 'Full Stack MERN Architecture',
        issuer: 'Prof. Ananya Sen',
        skills: ['React', 'Node.js', 'MongoDB'],
        grade: 'A+',
      });

      expect(Certificate.create).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'course_completion',
          title: 'Full Stack MERN Architecture',
          recipientName: 'Rahul Sharma',
          recipientEmail: 'rahul.sharma@example.com',
          qrCodeDataUrl: 'data:image/png;base64,mockQrCodeDataUrl',
          integrityHash: expect.any(String),
        })
      );

      expect(notificationService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          recipient: 'user-101',
          type: 'certificate_issued',
        })
      );

      expect(result).toBe(fakeCert);
    });

    it('throws ApiError if certificate title is omitted', async () => {
      await expect(
        certificateService.issueCertificate({ student: 'student-1' })
      ).rejects.toThrow('Certificate title is required');
    });
  });

  describe('verifyCertificate', () => {
    it('returns privacy-safe verification details for a valid certificate', async () => {
      const issuedAt = new Date('2026-06-15T10:00:00.000Z');
      const hash = crypto.createHash('sha256').update(`student-202|internship_completion|AI Research Intern|TechCorp|PRASH-INT-2026-XY7890|${issuedAt.toISOString()}`).digest('hex');

      const mockCert = {
        certificateNumber: 'PRASH-INT-2026-XY7890',
        type: 'internship_completion',
        title: 'AI Research Intern',
        issuer: 'TechCorp Labs',
        organization: 'TechCorp Global',
        recipientName: 'Priya Patel',
        recipientEmail: 'priya.private@example.com', // Private, should NOT be returned
        issuedAt,
        grade: 'Outstanding',
        skills: ['PyTorch', 'Transformers', 'FastAPI'],
        integrityHash: hash,
        isRevoked: false,
        qrCodeDataUrl: 'data:image/png;base64,qr',
        computeIntegrityHash: jest.fn().mockReturnValue(hash),
      };

      Certificate.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockCert),
        }),
      });

      const verification = await certificateService.verifyCertificate('PRASH-INT-2026-XY7890');

      expect(verification.isValid).toBe(true);
      expect(verification.isTampered).toBe(false);
      expect(verification.certificateNumber).toBe('PRASH-INT-2026-XY7890');
      expect(verification.recipientName).toBe('Priya Patel');
      expect(verification.title).toBe('AI Research Intern');
      expect(verification.issuer).toBe('TechCorp Labs');
      expect(verification.skills).toEqual(['PyTorch', 'Transformers', 'FastAPI']);

      // SECURITY CRITERIA: Ensure no sensitive PII is exposed
      expect(verification.recipientEmail).toBeUndefined();
      expect(verification.phone).toBeUndefined();
    });

    it('detects tampered certificate where recomputed hash fails to match', async () => {
      const mockCert = {
        certificateNumber: 'PRASH-CRS-2026-TAMPER',
        type: 'course_completion',
        title: 'Tampered Title',
        integrityHash: 'original-authentic-hash',
        isRevoked: false,
        computeIntegrityHash: jest.fn().mockReturnValue('different-tampered-hash'),
      };

      Certificate.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockCert),
        }),
      });

      const verification = await certificateService.verifyCertificate('PRASH-CRS-2026-TAMPER');

      expect(verification.isValid).toBe(false);
      expect(verification.isTampered).toBe(true);
    });

    it('identifies revoked certificates with reason', async () => {
      const hash = 'valid-hash';
      const mockCert = {
        certificateNumber: 'PRASH-CRS-2026-REVOKED',
        type: 'course_completion',
        title: 'Plagiarized Project',
        integrityHash: hash,
        isRevoked: true,
        revokedReason: 'Academic integrity violation',
        computeIntegrityHash: jest.fn().mockReturnValue(hash),
      };

      Certificate.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockCert),
        }),
      });

      const verification = await certificateService.verifyCertificate('PRASH-CRS-2026-REVOKED');

      expect(verification.isValid).toBe(false);
      expect(verification.isRevoked).toBe(true);
      expect(verification.revokedReason).toBe('Academic integrity violation');
    });

    it('throws 404 for unknown certificate number', async () => {
      Certificate.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(null),
        }),
      });

      await expect(
        certificateService.verifyCertificate('PRASH-NONEXISTENT')
      ).rejects.toThrow('Certificate not found or invalid');
    });
  });

  describe('revokeCertificate', () => {
    it('updates certificate status to revoked and notifies the recipient', async () => {
      const revokedCert = {
        _id: 'cert-1',
        title: 'Cloud Architecture',
        certificateNumber: 'PRASH-CRS-2026-001',
        isRevoked: true,
        revokedReason: 'Course discontinued',
        recipientUser: 'user-1',
      };

      Certificate.findByIdAndUpdate.mockResolvedValue(revokedCert);
      notificationService.create.mockResolvedValue({});

      const result = await certificateService.revokeCertificate('cert-1', 'Course discontinued', { _id: 'admin-1' });

      expect(result.isRevoked).toBe(true);
      expect(notificationService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          recipient: 'user-1',
          type: 'certificate_revoked',
        })
      );
    });
  });
});
