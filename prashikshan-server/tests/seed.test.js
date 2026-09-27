const { seed } = require('../scripts/seed');

describe('seed script', () => {
  it('creates default demo accounts and internships without a stale index error', async () => {
    await expect(seed()).resolves.toBeUndefined();

    const User = require('../src/models/User');
    const Internship = require('../src/models/Internship');

    await expect(User.countDocuments()).resolves.toBeGreaterThan(0);
    await expect(Internship.countDocuments()).resolves.toBeGreaterThan(0);
  });
});
