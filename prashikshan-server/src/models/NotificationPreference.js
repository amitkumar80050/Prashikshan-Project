const mongoose = require('mongoose');

const channelToggleSchema = new mongoose.Schema(
  {
    in_app: { type: Boolean, default: true },
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
  },
  { _id: false }
);

const notificationPreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    channels: {
      in_app: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
    },
    categories: {
      applications: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: true }),
      },
      interviews: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: true }),
      },
      messages: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: false, push: true }),
      },
      mentorship: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: true }),
      },
      courses: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: false }),
      },
      certificates: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: true }),
      },
      jobs: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: false }),
      },
      system: {
        type: channelToggleSchema,
        default: () => ({ in_app: true, email: true, push: true }),
      },
    },
    doNotDisturb: {
      enabled: { type: Boolean, default: false },
      from: { type: String, default: '22:00' },
      to: { type: String, default: '07:00' },
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.NotificationPreference ||
  mongoose.model('NotificationPreference', notificationPreferenceSchema);
