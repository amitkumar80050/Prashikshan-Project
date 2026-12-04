const mongoose = require('mongoose');
const AlumniProfile = require('../../models/AlumniProfile');
const AlumniConnection = require('../../models/AlumniConnection');
const AlumniReferral = require('../../models/AlumniReferral');
const AlumniReferralRequest = require('../../models/AlumniReferralRequest');
const AlumniStory = require('../../models/AlumniStory');
const User = require('../../models/User');
const Notification = require('../../models/Notification');
const ApiError = require('../../shared/ApiError');
const { USER_ROLES } = require('../../utils/constants');

class AlumniService {
  /**
   * Helper: Check if two users have an accepted connection
   */
  async areUsersConnected(userId1, userId2) {
    if (!userId1 || !userId2) return false;
    if (userId1.toString() === userId2.toString()) return true;

    const connection = await AlumniConnection.findOne({
      $or: [
        { requester: userId1, recipient: userId2, status: 'accepted' },
        { requester: userId2, recipient: userId1, status: 'accepted' },
      ],
    });
    return Boolean(connection);
  }

  /**
   * Helper: Mask privacy fields based on visibility & consent
   */
  sanitizeAlumniProfile(profile, requestingUser, isConnected = false) {
    if (!profile) return null;
    const doc = profile.toObject ? profile.toObject() : { ...profile };

    const isSelf = requestingUser && doc.user?._id?.toString() === requestingUser._id?.toString();
    const isSuperAdmin = requestingUser?.role === USER_ROLES.SUPER_ADMIN;

    // Contact details masking
    if (!isSelf && !isSuperAdmin && !isConnected) {
      if (!doc.showEmail && doc.user) {
        doc.user.email = undefined;
      }
      if (!doc.showPhone && doc.user) {
        doc.user.phone = undefined;
      }
    }

    return doc;
  }

  /**
   * 1. Get Alumni Directory with strict visibility enforcement
   */
  async getDirectory(queryParams = {}, requestingUser = null) {
    const {
      search,
      college,
      industry,
      currentCompany,
      graduationYear,
      skills,
      mentorshipAvailable,
      referralsAvailable,
      featured,
      page = 1,
      limit = 20,
    } = queryParams;

    const filter = {};

    // Basic filters
    if (college) filter.college = college;
    if (industry) filter.industry = { $regex: industry, $options: 'i' };
    if (currentCompany) filter.currentCompany = { $regex: currentCompany, $options: 'i' };
    if (graduationYear) filter.graduationYear = Number(graduationYear);
    if (skills) {
      const skillsArr = Array.isArray(skills)
        ? skills
        : skills.split(',').map((s) => s.trim());
      filter.skills = { $in: skillsArr.map((s) => new RegExp(s, 'i')) };
    }
    if (mentorshipAvailable !== undefined) {
      filter.mentorshipAvailable = mentorshipAvailable === 'true' || mentorshipAvailable === true;
    }
    if (referralsAvailable !== undefined) {
      filter.referralsAvailable = referralsAvailable === 'true' || referralsAvailable === true;
    }
    if (featured !== undefined) {
      filter.featured = featured === 'true' || featured === true;
    }

    // Keyword Search
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { currentCompany: regex },
        { currentDesignation: regex },
        { industry: regex },
        { degree: regex },
        { department: regex },
        { skills: regex },
        { bio: regex },
        { headline: regex },
      ];
    }

    // STRICT VISIBILITY RULES (Acceptance Criteria: Visibility settings are respected everywhere)
    const isSuperAdmin = requestingUser?.role === USER_ROLES.SUPER_ADMIN;

    if (!isSuperAdmin) {
      const visibilityConditions = [{ visibility: 'public' }];

      if (requestingUser) {
        // Can view own profile regardless of visibility
        visibilityConditions.push({ user: requestingUser._id });

        // College only: if requesting user has a college assigned
        if (requestingUser.college) {
          visibilityConditions.push({
            visibility: 'college_only',
            college: requestingUser.college,
          });
        }

        // Connections only: find all user IDs connected to requesting user
        const acceptedConnections = await AlumniConnection.find({
          $or: [
            { requester: requestingUser._id, status: 'accepted' },
            { recipient: requestingUser._id, status: 'accepted' },
          ],
        });

        const connectedUserIds = acceptedConnections.map((c) =>
          c.requester.toString() === requestingUser._id.toString()
            ? c.recipient
            : c.requester
        );

        if (connectedUserIds.length > 0) {
          visibilityConditions.push({
            visibility: 'connections_only',
            user: { $in: connectedUserIds },
          });
        }
      }

      // Combine visibility conditions
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: visibilityConditions }];
        delete filter.$or;
      } else {
        filter.$or = visibilityConditions;
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [profiles, total] = await Promise.all([
      AlumniProfile.find(filter)
        .populate('user', 'firstName lastName email phone role profile')
        .populate('college', 'name code city state')
        .sort({ featured: -1, connectionsCount: -1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AlumniProfile.countDocuments(filter),
    ]);

    // Sanitize contact info per user permissions
    const sanitized = await Promise.all(
      profiles.map(async (prof) => {
        const isConnected = requestingUser
          ? await this.areUsersConnected(requestingUser._id, prof.user?._id)
          : false;
        return this.sanitizeAlumniProfile(prof, requestingUser, isConnected);
      })
    );

    return {
      profiles: sanitized,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    };
  }

  /**
   * 2. Get Profile by ID with strict visibility enforcement
   */
  async getProfileById(profileId, requestingUser = null) {
    const profile = await AlumniProfile.findById(profileId)
      .populate('user', 'firstName lastName email phone role profile')
      .populate('college', 'name code city state accreditation address');

    if (!profile) {
      throw ApiError.notFound('Alumni profile not found');
    }

    const isSelf = requestingUser && profile.user?._id?.toString() === requestingUser._id?.toString();
    const isSuperAdmin = requestingUser?.role === USER_ROLES.SUPER_ADMIN;

    // Check relationship status
    let connectionStatus = 'none';
    let isConnected = false;

    if (requestingUser && !isSelf) {
      const existingConn = await AlumniConnection.findOne({
        $or: [
          { requester: requestingUser._id, recipient: profile.user._id },
          { requester: profile.user._id, recipient: requestingUser._id },
        ],
      });

      if (existingConn) {
        if (existingConn.status === 'accepted') {
          connectionStatus = 'accepted';
          isConnected = true;
        } else if (existingConn.status === 'pending') {
          connectionStatus =
            existingConn.requester.toString() === requestingUser._id.toString()
              ? 'pending_sent'
              : 'pending_received';
        } else {
          connectionStatus = existingConn.status;
        }
      }
    }

    // STRICT VISIBILITY ENFORCEMENT
    if (!isSelf && !isSuperAdmin) {
      if (profile.visibility === 'private') {
        throw ApiError.forbidden('This alumni profile is private.');
      }

      if (profile.visibility === 'connections_only' && !isConnected) {
        throw ApiError.forbidden(
          'This profile is only accessible to connected connections.'
        );
      }

      if (profile.visibility === 'college_only') {
        const sameCollege =
          requestingUser?.college &&
          profile.college?._id &&
          requestingUser.college.toString() === profile.college._id.toString();

        if (!sameCollege) {
          throw ApiError.forbidden(
            'This profile is only visible to members of the same institution.'
          );
        }
      }
    }

    const sanitized = this.sanitizeAlumniProfile(profile, requestingUser, isConnected);
    return {
      ...sanitized,
      connectionStatus,
    };
  }

  /**
   * 3. Get or Initialize My Profile
   */
  async getMyProfile(user) {
    let profile = await AlumniProfile.findOne({ user: user._id })
      .populate('user', 'firstName lastName email phone role profile')
      .populate('college', 'name code city state');

    if (!profile) {
      // Find or fallback college
      const collegeId = user.college || (await User.findById(user._id))?.college;
      if (!collegeId) {
        // Find default or first college if user didn't have one
        const College = mongoose.model('College');
        const defaultCollege = await College.findOne();
        if (defaultCollege) {
          profile = await AlumniProfile.create({
            user: user._id,
            college: defaultCollege._id,
            graduationYear: new Date().getFullYear() - 2,
            currentCompany: 'Tech Pioneer Inc.',
            currentDesignation: 'Senior Software Engineer',
            headline: 'Engineering leader & Prashikshan alumnus',
            bio: 'Passionate about guiding the next generation of engineers and tech founders.',
          });
        }
      } else {
        profile = await AlumniProfile.create({
          user: user._id,
          college: collegeId,
          graduationYear: new Date().getFullYear() - 2,
          currentCompany: 'Tech Pioneer Inc.',
          currentDesignation: 'Senior Software Engineer',
          headline: 'Engineering leader & Prashikshan alumnus',
          bio: 'Passionate about guiding the next generation of engineers and tech founders.',
        });
      }

      profile = await AlumniProfile.findById(profile._id)
        .populate('user', 'firstName lastName email phone role profile')
        .populate('college', 'name code city state');
    }

    return profile;
  }

  /**
   * 4. Update Profile
   */
  async updateProfile(userId, updateData) {
    let profile = await AlumniProfile.findOne({ user: userId });
    if (!profile) {
      throw ApiError.notFound('Alumni profile not found');
    }

    const allowedFields = [
      'degree',
      'department',
      'graduationYear',
      'currentCompany',
      'currentDesignation',
      'industry',
      'location',
      'experienceYears',
      'skills',
      'bio',
      'headline',
      'linkedinUrl',
      'githubUrl',
      'portfolioUrl',
      'twitterUrl',
      'mentorshipAvailable',
      'mentorshipTopics',
      'referralsAvailable',
      'visibility',
      'showEmail',
      'showPhone',
    ];

    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        profile[field] = updateData[field];
      }
    });

    await profile.save();

    return AlumniProfile.findById(profile._id)
      .populate('user', 'firstName lastName email phone role profile')
      .populate('college', 'name code city state');
  }

  /**
   * 5. Connection Requests: Send
   */
  async sendConnectionRequest(requesterId, recipientId, message) {
    if (requesterId.toString() === recipientId.toString()) {
      throw ApiError.badRequest('Cannot connect with yourself.');
    }

    const recipientUser = await User.findById(recipientId);
    if (!recipientUser) {
      throw ApiError.notFound('Recipient user not found.');
    }

    let connection = await AlumniConnection.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId },
      ],
    });

    if (connection) {
      if (connection.status === 'accepted') {
        throw ApiError.badRequest('You are already connected.');
      }
      if (connection.status === 'pending') {
        throw ApiError.badRequest('A connection request is already pending.');
      }
      // If previously rejected or withdrawn, allow re-requesting
      connection.requester = requesterId;
      connection.recipient = recipientId;
      connection.status = 'pending';
      connection.message = message || 'Hello! I would love to connect with you on Prashikshan.';
      connection.connectedAt = null;
      await connection.save();
    } else {
      connection = await AlumniConnection.create({
        requester: requesterId,
        recipient: recipientId,
        message: message || 'Hello! I would love to connect with you on Prashikshan.',
      });
    }

    // Notify recipient
    const requesterUser = await User.findById(requesterId);
    const requesterName = requesterUser
      ? `${requesterUser.firstName} ${requesterUser.lastName}`
      : 'Someone';

    await Notification.create({
      recipient: recipientId,
      type: 'alumni_connect',
      title: 'New Connection Request',
      body: `${requesterName} wants to connect with you on the Alumni Network.`,
      link: '/alumni/connections',
      channel: 'in_app',
    });

    return connection;
  }

  /**
   * 6. Respond to Connection Request (Accept / Reject)
   */
  async respondConnectionRequest(connectionId, userId, action) {
    const connection = await AlumniConnection.findById(connectionId);
    if (!connection) {
      throw ApiError.notFound('Connection request not found.');
    }

    if (connection.recipient.toString() !== userId.toString()) {
      throw ApiError.forbidden('You are not authorized to respond to this request.');
    }

    if (action === 'accept') {
      connection.status = 'accepted';
      connection.connectedAt = new Date();
      await connection.save();

      // Increment connections counts
      await AlumniProfile.findOneAndUpdate(
        { user: connection.requester },
        { $inc: { connectionsCount: 1 } }
      );
      await AlumniProfile.findOneAndUpdate(
        { user: connection.recipient },
        { $inc: { connectionsCount: 1 } }
      );

      // Notify requester
      const recipientUser = await User.findById(userId);
      const recipientName = recipientUser
        ? `${recipientUser.firstName} ${recipientUser.lastName}`
        : 'An alumni';

      await Notification.create({
        recipient: connection.requester,
        type: 'alumni_connect',
        title: 'Connection Accepted',
        body: `${recipientName} accepted your connection request!`,
        link: `/alumni/connections`,
        channel: 'in_app',
      });
    } else if (action === 'reject') {
      connection.status = 'rejected';
      await connection.save();
    } else {
      throw ApiError.badRequest('Invalid action. Must be accept or reject.');
    }

    return connection;
  }

  /**
   * 7. Get My Connections
   */
  async getMyConnections(userId, status = 'all') {
    const filter = {
      $or: [{ requester: userId }, { recipient: userId }],
    };

    if (status !== 'all') {
      filter.status = status;
    }

    const connections = await AlumniConnection.find(filter)
      .populate('requester', 'firstName lastName email phone role profile')
      .populate('recipient', 'firstName lastName email phone role profile')
      .sort({ updatedAt: -1 });

    return connections;
  }

  /**
   * 8. Remove or Withdraw Connection
   */
  async removeConnection(connectionId, userId) {
    const connection = await AlumniConnection.findById(connectionId);
    if (!connection) {
      throw ApiError.notFound('Connection not found.');
    }

    const isParty =
      connection.requester.toString() === userId.toString() ||
      connection.recipient.toString() === userId.toString();

    if (!isParty) {
      throw ApiError.forbidden('Not authorized to remove this connection.');
    }

    if (connection.status === 'accepted') {
      await AlumniProfile.findOneAndUpdate(
        { user: connection.requester },
        { $inc: { connectionsCount: -1 } }
      );
      await AlumniProfile.findOneAndUpdate(
        { user: connection.recipient },
        { $inc: { connectionsCount: -1 } }
      );
    }

    await AlumniConnection.findByIdAndDelete(connectionId);
    return { success: true };
  }

  /**
   * 9. Job Referrals: Create Posting
   */
  async createReferralPosting(userId, postData) {
    const profile = await AlumniProfile.findOne({ user: userId });

    const referral = await AlumniReferral.create({
      alumni: userId,
      alumniProfile: profile?._id,
      companyName: postData.companyName || profile?.currentCompany || 'Tech Corp',
      jobTitle: postData.jobTitle,
      jobId: postData.jobId || '',
      jobUrl: postData.jobUrl || '',
      location: postData.location || 'Remote',
      employmentType: postData.employmentType || 'full_time',
      experienceRequired: postData.experienceRequired || '0-2 Years',
      description: postData.description,
      skillsRequired: Array.isArray(postData.skillsRequired)
        ? postData.skillsRequired
        : (postData.skillsRequired || '').split(',').map((s) => s.trim()).filter(Boolean),
      deadline: postData.deadline || null,
      referralLimit: Number(postData.referralLimit) || 15,
    });

    return referral;
  }

  /**
   * 10. Job Referrals: List
   */
  async getReferrals(queryParams = {}) {
    const { company, search, employmentType, status = 'active', page = 1, limit = 15 } = queryParams;
    const filter = {};

    if (status) filter.status = status;
    if (company) filter.companyName = { $regex: company, $options: 'i' };
    if (employmentType) filter.employmentType = employmentType;

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { jobTitle: regex },
        { companyName: regex },
        { description: regex },
        { skillsRequired: regex },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [referrals, total] = await Promise.all([
      AlumniReferral.find(filter)
        .populate('alumni', 'firstName lastName email profile')
        .populate('alumniProfile', 'currentCompany currentDesignation graduationYear')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AlumniReferral.countDocuments(filter),
    ]);

    return {
      referrals,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    };
  }

  /**
   * 11. Job Referrals: Apply / Request Referral
   */
  async applyForReferral(studentId, referralId, applicationData) {
    const referral = await AlumniReferral.findById(referralId);
    if (!referral) {
      throw ApiError.notFound('Referral posting not found.');
    }

    if (referral.status === 'closed') {
      throw ApiError.badRequest('This referral window is closed.');
    }

    if (referral.referralsCount >= referral.referralLimit) {
      throw ApiError.badRequest('Maximum referral requests limit reached.');
    }

    // Check duplicate
    const existing = await AlumniReferralRequest.findOne({
      referral: referralId,
      student: studentId,
    });

    if (existing) {
      throw ApiError.badRequest('You have already requested a referral for this position.');
    }

    const studentUser = await User.findById(studentId);

    const request = await AlumniReferralRequest.create({
      referral: referralId,
      student: studentId,
      alumni: referral.alumni,
      fullName: applicationData.fullName || `${studentUser?.firstName} ${studentUser?.lastName}`,
      email: applicationData.email || studentUser?.email,
      phone: applicationData.phone || studentUser?.phone || '',
      resumeUrl: applicationData.resumeUrl,
      portfolioUrl: applicationData.portfolioUrl || '',
      coverNote: applicationData.coverNote,
    });

    // Increment count
    await AlumniReferral.findByIdAndUpdate(referralId, { $inc: { referralsCount: 1 } });

    // Notify alumni
    await Notification.create({
      recipient: referral.alumni,
      type: 'alumni_referral',
      title: 'New Job Referral Request',
      body: `${request.fullName} requested a referral for ${referral.jobTitle} at ${referral.companyName}.`,
      link: `/alumni/referrals`,
      channel: 'in_app',
    });

    return request;
  }

  /**
   * 12. Job Referrals: Get Applicants for Referral
   */
  async getReferralApplicants(referralId, alumniUserId) {
    const referral = await AlumniReferral.findById(referralId);
    if (!referral) {
      throw ApiError.notFound('Referral not found.');
    }

    if (referral.alumni.toString() !== alumniUserId.toString()) {
      throw ApiError.forbidden('Not authorized to view these applicants.');
    }

    const applicants = await AlumniReferralRequest.find({ referral: referralId })
      .populate('student', 'firstName lastName email profile')
      .sort({ createdAt: -1 });

    return applicants;
  }

  /**
   * 13. Job Referrals: Review Applicant Status
   */
  async updateReferralApplicantStatus(requestId, alumniUserId, status, feedback = '') {
    const request = await AlumniReferralRequest.findById(requestId).populate('referral');
    if (!request) {
      throw ApiError.notFound('Referral request not found.');
    }

    if (request.alumni.toString() !== alumniUserId.toString()) {
      throw ApiError.forbidden('Not authorized to review this application.');
    }

    request.status = status;
    request.feedback = feedback;
    request.reviewedAt = new Date();
    await request.save();

    // Notify student
    const statusTitles = {
      referred: 'Referral Submitted!',
      reviewed: 'Referral Under Review',
      rejected: 'Referral Request Update',
    };

    await Notification.create({
      recipient: request.student,
      type: 'alumni_referral',
      title: statusTitles[status] || 'Referral Update',
      body: `Your referral request for ${request.referral?.jobTitle} at ${request.referral?.companyName} was marked as ${status}.`,
      link: `/alumni/referrals`,
      channel: 'in_app',
    });

    return request;
  }

  /**
   * 14. Job Referrals: Get My Requests (as student)
   */
  async getMyReferralRequests(studentId) {
    const requests = await AlumniReferralRequest.find({ student: studentId })
      .populate({
        path: 'referral',
        populate: { path: 'alumni', select: 'firstName lastName email profile' },
      })
      .sort({ createdAt: -1 });

    return requests;
  }

  /**
   * 15. Job Referrals: Get My Postings (as alumni)
   */
  async getMyReferralPostings(alumniUserId) {
    const postings = await AlumniReferral.find({ alumni: alumniUserId }).sort({
      createdAt: -1,
    });
    return postings;
  }

  /**
   * 16. Stories: List
   */
  async getStories(queryParams = {}) {
    const { tag, search, page = 1, limit = 10 } = queryParams;
    const filter = { isPublished: true };

    if (tag) filter.tags = tag;
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ title: regex }, { summary: regex }, { content: regex }];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [stories, total] = await Promise.all([
      AlumniStory.find(filter)
        .populate('alumni', 'firstName lastName email profile')
        .populate('alumniProfile', 'currentCompany currentDesignation graduationYear')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AlumniStory.countDocuments(filter),
    ]);

    return {
      stories,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    };
  }

  /**
   * 17. Stories: Create
   */
  async createStory(alumniUserId, storyData) {
    const profile = await AlumniProfile.findOne({ user: alumniUserId });

    const story = await AlumniStory.create({
      alumni: alumniUserId,
      alumniProfile: profile?._id,
      title: storyData.title,
      summary: storyData.summary,
      content: storyData.content,
      coverImage: storyData.coverImage || '',
      tags: Array.isArray(storyData.tags)
        ? storyData.tags
        : (storyData.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
    });

    return story;
  }

  /**
   * 18. Stories: Toggle Like
   */
  async toggleStoryLike(storyId, userId) {
    const story = await AlumniStory.findById(storyId);
    if (!story) {
      throw ApiError.notFound('Story not found.');
    }

    const alreadyLiked = story.likes.some((id) => id.toString() === userId.toString());
    if (alreadyLiked) {
      story.likes = story.likes.filter((id) => id.toString() !== userId.toString());
      story.likesCount = Math.max(0, story.likesCount - 1);
    } else {
      story.likes.push(userId);
      story.likesCount += 1;
    }

    await story.save();
    return { liked: !alreadyLiked, likesCount: story.likesCount };
  }
}

module.exports = new AlumniService();
