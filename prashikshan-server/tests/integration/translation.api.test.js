const request = require('supertest');
const axios = require('axios');
const app = require('../../src/app');

jest.mock('axios', () => ({
  ...jest.requireActual('axios'),
  post: jest.fn(),
}));

describe('POST /api/v1/translation/translate', () => {
  beforeEach(() => {
    axios.post.mockReset();
  });

  it('translates a batch through LibreTranslate', async () => {
    axios.post.mockResolvedValue({
      data: { translatedText: ['डैशबोर्ड', 'सेटिंग्स'] },
    });

    const response = await request(app)
      .post('/api/v1/translation/translate')
      .send({ texts: ['Dashboard', 'Settings'], target: 'hi' });

    expect(response.status).toBe(200);
    expect(response.body.data.translations).toEqual(['डैशबोर्ड', 'सेटिंग्स']);
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/translate$/),
      expect.objectContaining({ q: ['Dashboard', 'Settings'], source: 'en', target: 'hi' }),
      expect.objectContaining({ timeout: 15000 })
    );
  });

  it('rejects unsupported target languages without calling LibreTranslate', async () => {
    const response = await request(app)
      .post('/api/v1/translation/translate')
      .send({ texts: ['Dashboard'], target: 'xx' });

    expect(response.status).toBe(400);
    expect(axios.post).not.toHaveBeenCalled();
  });

  it('returns a gateway error when LibreTranslate fails', async () => {
    axios.post.mockRejectedValue(new Error('upstream unavailable'));

    const response = await request(app)
      .post('/api/v1/translation/translate')
      .send({ texts: ['Dashboard'], target: 'hi' });

    expect(response.status).toBe(502);
    expect(response.body.message).toMatch(/Translation service is unavailable/);
  });
});
