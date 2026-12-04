const alumniService = require('./alumni.service');

class AlumniController {
  async getDirectory(req, res, next) {
    try {
      const result = await alumniService.getDirectory(req.query, req.user);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async getProfileById(req, res, next) {
    try {
      const profile = await alumniService.getProfileById(req.params.id, req.user);
      res.status(200).json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  }

  async getMyProfile(req, res, next) {
    try {
      const profile = await alumniService.getMyProfile(req.user);
      res.status(200).json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  }

  async updateMyProfile(req, res, next) {
    try {
      const profile = await alumniService.updateProfile(req.user._id, req.body);
      res.status(200).json({
        success: true,
        message: 'Alumni profile updated successfully',
        data: profile,
      });
    } catch (err) {
      next(err);
    }
  }

  // Connections
  async sendConnectionRequest(req, res, next) {
    try {
      const connection = await alumniService.sendConnectionRequest(
        req.user._id,
        req.body.recipientId,
        req.body.message
      );
      res.status(201).json({
        success: true,
        message: 'Connection request sent successfully',
        data: connection,
      });
    } catch (err) {
      next(err);
    }
  }

  async respondConnectionRequest(req, res, next) {
    try {
      const connection = await alumniService.respondConnectionRequest(
        req.params.id,
        req.user._id,
        req.body.action
      );
      res.status(200).json({
        success: true,
        message: `Connection request ${req.body.action}ed successfully`,
        data: connection,
      });
    } catch (err) {
      next(err);
    }
  }

  async getMyConnections(req, res, next) {
    try {
      const connections = await alumniService.getMyConnections(
        req.user._id,
        req.query.status || 'all'
      );
      res.status(200).json({ success: true, data: connections });
    } catch (err) {
      next(err);
    }
  }

  async removeConnection(req, res, next) {
    try {
      await alumniService.removeConnection(req.params.id, req.user._id);
      res.status(200).json({ success: true, message: 'Connection removed successfully' });
    } catch (err) {
      next(err);
    }
  }

  // Referrals
  async createReferralPosting(req, res, next) {
    try {
      const referral = await alumniService.createReferralPosting(req.user._id, req.body);
      res.status(201).json({
        success: true,
        message: 'Referral posting created successfully',
        data: referral,
      });
    } catch (err) {
      next(err);
    }
  }

  async getReferrals(req, res, next) {
    try {
      const result = await alumniService.getReferrals(req.query);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async applyForReferral(req, res, next) {
    try {
      const request = await alumniService.applyForReferral(
        req.user._id,
        req.params.id,
        req.body
      );
      res.status(201).json({
        success: true,
        message: 'Referral request submitted successfully',
        data: request,
      });
    } catch (err) {
      next(err);
    }
  }

  async getReferralApplicants(req, res, next) {
    try {
      const applicants = await alumniService.getReferralApplicants(
        req.params.id,
        req.user._id
      );
      res.status(200).json({ success: true, data: applicants });
    } catch (err) {
      next(err);
    }
  }

  async updateReferralApplicantStatus(req, res, next) {
    try {
      const updated = await alumniService.updateReferralApplicantStatus(
        req.params.requestId,
        req.user._id,
        req.body.status,
        req.body.feedback
      );
      res.status(200).json({
        success: true,
        message: 'Referral applicant status updated',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  async getMyReferralRequests(req, res, next) {
    try {
      const requests = await alumniService.getMyReferralRequests(req.user._id);
      res.status(200).json({ success: true, data: requests });
    } catch (err) {
      next(err);
    }
  }

  async getMyReferralPostings(req, res, next) {
    try {
      const postings = await alumniService.getMyReferralPostings(req.user._id);
      res.status(200).json({ success: true, data: postings });
    } catch (err) {
      next(err);
    }
  }

  // Stories
  async getStories(req, res, next) {
    try {
      const result = await alumniService.getStories(req.query);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  }

  async createStory(req, res, next) {
    try {
      const story = await alumniService.createStory(req.user._id, req.body);
      res.status(201).json({
        success: true,
        message: 'Story published successfully',
        data: story,
      });
    } catch (err) {
      next(err);
    }
  }

  async toggleStoryLike(req, res, next) {
    try {
      const result = await alumniService.toggleStoryLike(req.params.id, req.user._id);
      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AlumniController();
