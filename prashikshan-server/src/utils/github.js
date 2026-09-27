const axios = require('axios');
const ApiError = require('../shared/ApiError');

const GITHUB_API = 'https://api.github.com';

/**
 * Thin GitHub REST API client. Uses GITHUB_TOKEN if set (raises the rate
 * limit from 60/hr to 5000/hr and allows private repos the token has
 * access to) — falls back to unauthenticated calls for public repos.
 */
const client = axios.create({
  baseURL: GITHUB_API,
  headers: {
    Accept: 'application/vnd.github+json',
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  },
});

async function safeGet(path) {
  try {
    const { data } = await client.get(path);
    return data;
  } catch (err) {
    if (err.response?.status === 404) throw ApiError.notFound('GitHub repository not found');
    if (err.response?.status === 403) throw ApiError.badRequest('GitHub API rate limit exceeded');
    throw ApiError.internal('Failed to reach GitHub API');
  }
}

exports.getRepoInfo = (owner, repo) => safeGet(`/repos/${owner}/${repo}`);

exports.getCommits = (owner, repo, { per_page = 10 } = {}) =>
  safeGet(`/repos/${owner}/${repo}/commits?per_page=${per_page}`);

exports.getContributors = (owner, repo) => safeGet(`/repos/${owner}/${repo}/contributors`);

exports.getOpenIssuesCount = async (owner, repo) => {
  const info = await exports.getRepoInfo(owner, repo);
  return info.open_issues_count;
};