import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CertificateCard from './CertificateCard';
import VerificationPanel from './VerificationPanel';
import QRCode from './QRCode';
import PDFExportButton from './PDFExportButton';

describe('Certification Module 26 - Frontend Reusable Components', () => {
  const mockCertificate = {
    _id: 'cert-101',
    title: 'Full Stack Modern Web Development',
    type: 'course_completion',
    certificateNumber: 'PRASH-CRS-2026-AB1234',
    issuer: 'Dr. Jane Doe',
    organization: 'Prashikshan Tech',
    issuedAt: '2026-06-15T12:00:00.000Z',
    grade: 'Distinction (A+)',
    skills: ['React', 'Node.js', 'PostgreSQL'],
    integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    qrCodeDataUrl: 'data:image/png;base64,mockQr',
    verificationUrl: 'http://localhost:5173/verify-certificate/PRASH-CRS-2026-AB1234',
    isRevoked: false,
    isValid: true,
  };

  describe('CertificateCard', () => {
    it('renders certificate title, ID, type badge, and issuer details', () => {
      render(
        <BrowserRouter>
          <CertificateCard certificate={mockCertificate} />
        </BrowserRouter>
      );

      expect(screen.getByText('Full Stack Modern Web Development')).toBeInTheDocument();
      expect(screen.getByText('PRASH-CRS-2026-AB1234')).toBeInTheDocument();
      expect(screen.getByText('Course Certificate')).toBeInTheDocument();
      expect(screen.getByText('Prashikshan Tech')).toBeInTheDocument();
      expect(screen.getByText('Verified')).toBeInTheDocument();
      expect(screen.getByText('Distinction (A+)')).toBeInTheDocument();
    });

    it('renders revoked status badge when certificate is marked revoked', () => {
      const revokedCert = {
        ...mockCertificate,
        isRevoked: true,
        revokedReason: 'Duplicate issue',
      };

      render(
        <BrowserRouter>
          <CertificateCard certificate={revokedCert} />
        </BrowserRouter>
      );

      expect(screen.getByText('Revoked')).toBeInTheDocument();
      expect(screen.getByText('Reason: Duplicate issue')).toBeInTheDocument();
    });
  });

  describe('VerificationPanel', () => {
    it('displays cryptographic trust verification, SHA-256 hash, and privacy-safe guarantee', () => {
      render(<VerificationPanel certificate={mockCertificate} />);

      expect(screen.getByText('Cryptographically Verified')).toBeInTheDocument();
      expect(screen.getByText('Authentic & Tamper-Resistant Credential')).toBeInTheDocument();
      expect(screen.getByText('PRASH-CRS-2026-AB1234')).toBeInTheDocument();
      expect(screen.getByText('Dr. Jane Doe')).toBeInTheDocument();
      expect(screen.getByText('Zero PII Exposed')).toBeInTheDocument();
      expect(
        screen.getByText('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
      ).toBeInTheDocument();
    });

    it('displays tampering warning if integrity check failed', () => {
      const tamperedCert = {
        ...mockCertificate,
        isValid: false,
        isTampered: true,
      };

      render(<VerificationPanel certificate={tamperedCert} />);

      expect(screen.getByText('Integrity Mismatch')).toBeInTheDocument();
      expect(screen.getByText('Potential Tampering Detected')).toBeInTheDocument();
    });

    it('displays revocation notice if revoked', () => {
      const revokedCert = {
        ...mockCertificate,
        isValid: false,
        isRevoked: true,
        revokedReason: 'Policy violation',
      };

      render(<VerificationPanel certificate={revokedCert} />);

      expect(screen.getByText('Certificate Revoked')).toBeInTheDocument();
      expect(screen.getByText(/Policy violation/)).toBeInTheDocument();
    });
  });

  describe('QRCode', () => {
    it('renders QR code image and verification helper', () => {
      render(
        <BrowserRouter>
          <QRCode
            dataUrl={mockCertificate.qrCodeDataUrl}
            verificationUrl={mockCertificate.verificationUrl}
            certificateNumber={mockCertificate.certificateNumber}
          />
        </BrowserRouter>
      );

      const img = screen.getByRole('img');
      expect(img).toHaveAttribute('src', 'data:image/png;base64,mockQr');
      expect(screen.getByText('Verifiable QR Code')).toBeInTheDocument();
      expect(screen.getByText('Scan to verify authenticity')).toBeInTheDocument();
      expect(screen.getByText('Copy Link')).toBeInTheDocument();
      expect(screen.getByText('Save QR')).toBeInTheDocument();
    });
  });

  describe('PDFExportButton', () => {
    it('renders PDF download button with proper labels', () => {
      render(
        <PDFExportButton
          certificateId="cert-101"
          certificateNumber="PRASH-CRS-2026-AB1234"
        />
      );

      expect(screen.getByRole('button', { name: /Download PDF/i })).toBeInTheDocument();
    });
  });
});
