const companyService = require('../../src/modules/companies/company.service');
const { createUser, createCompanyWithHR, objectId } = require('../factories');
const ApiError = require('../../src/shared/ApiError');

describe('company.service', () => {
  describe('createCompany', () => {
    it('creates a company, links the user, and creates an admin_hr record', async () => {
      const { user } = await createUser({ role: 'company_hr' });
      const HR = require('../../src/models/HR');

      const company = await companyService.createCompany(
        { name: 'Acme Inc', registrationNumber: 'REG-ACME-001' },
        { id: user._id, role: user.role }
      );

      expect(company.name).toBe('Acme Inc');
      expect(company.isVerified).toBe(false);

      const hrRecord = await HR.findOne({ company: company._id, user: user._id });
      expect(hrRecord).not.toBeNull();
      expect(hrRecord.role).toBe('admin_hr');
    });

    it('rejects duplicate registration numbers', async () => {
      const { user } = await createUser({ role: 'company_hr' });
      await companyService.createCompany(
        { name: 'Acme Inc', registrationNumber: 'REG-DUPE-001' },
        { id: user._id, role: user.role }
      );

      await expect(
        companyService.createCompany(
          { name: 'Other Name', registrationNumber: 'REG-DUPE-001' },
          { id: user._id, role: user.role }
        )
      ).rejects.toThrow(ApiError);
    });

    it('rejects a second company membership for the same owner', async () => {
      const { user, company } = await createCompanyWithHR();

      await expect(
        companyService.createCompany(
          { name: 'Second Company', registrationNumber: 'REG-SECOND-001' },
          { id: user._id, role: user.role }
        )
      ).rejects.toThrow(ApiError);
      expect(await require('../../src/models/Company').countDocuments()).toBe(1);
      expect(String(user.company)).toBe(String(company._id));
    });
  });

  describe('getMyCompany', () => {
    it('throws 404 when the user has no linked company', async () => {
      const { user } = await createUser({ role: 'company_hr' });
      await expect(companyService.getMyCompany(user._id)).rejects.toThrow(ApiError);
    });

    it('returns the linked company', async () => {
      const { user, company } = await createCompanyWithHR();
      const result = await companyService.getMyCompany(user._id);
      expect(String(result._id)).toBe(String(company._id));
    });
  });

  describe('verifyCompany', () => {
    it('rejects verification from a non-super_admin actor', async () => {
      const { company } = await createCompanyWithHR();
      const { user: nonAdmin } = await createUser({ role: 'company_hr' });

      await expect(
        companyService.verifyCompany(company._id, { id: nonAdmin._id, role: nonAdmin.role })
      ).rejects.toThrow(ApiError);
    });

    it('marks the company verified when called by super_admin', async () => {
      const { company } = await createCompanyWithHR();
      const { user: admin } = await createUser({ role: 'super_admin' });

      const result = await companyService.verifyCompany(company._id, { id: admin._id, role: admin.role });
      expect(result.isVerified).toBe(true);
      expect(String(result.verifiedBy)).toBe(String(admin._id));
    });
  });

  describe('addHR / getHRList', () => {
    it('adds a new HR member and lists both the admin and the new one', async () => {
      const { user } = await createCompanyWithHR();
      const { user: newHrUser } = await createUser({ role: 'company_hr' });

      await companyService.addHR(user._id, {
        user: newHrUser._id,
        designation: 'Recruiter',
        role: 'recruiter',
      });

      const list = await companyService.getHRList(user._id);
      expect(list.length).toBe(2); // original admin_hr + newly added recruiter
    });

    it('rejects duplicate HR membership records', async () => {
      const { user } = await createCompanyWithHR();
      const { user: newHrUser } = await createUser({ role: 'company_hr' });
      const details = { user: newHrUser._id, designation: 'Recruiter', role: 'recruiter' };

      await companyService.addHR(user._id, details);
      await expect(companyService.addHR(user._id, details)).rejects.toThrow(ApiError);
    });
  });
});