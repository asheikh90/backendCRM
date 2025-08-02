import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    trim: true,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  leadSource: {
    type: String,
    required: [true, 'Lead source is required'],
    enum: ['website', 'gmb', 'cold-email', 'manual', 'referral', 'social-media'],
    default: 'manual'
  },
  serviceType: {
    type: String,
    required: [true, 'Service type is required'],
    enum: ['collision-repair', 'dent-removal', 'paint-work', 'glass-repair', 'detailing', 'other'],
    default: 'collision-repair'
  },
  status: {
    type: String,
    required: true,
    enum: ['new', 'quote-sent', 'follow-up', 'booked', 'closed-won', 'closed-lost'],
    default: 'new'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  estimatedValue: {
    type: Number,
    min: [0, 'Estimated value cannot be negative']
  },
  followUpFlag: {
    type: Boolean,
    default: false
  },
  followUpDate: {
    type: Date
  },
  lastContactDate: {
    type: Date,
    default: Date.now
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for better query performance
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ followUpFlag: 1, followUpDate: 1 });
leadSchema.index({ tags: 1 });
leadSchema.index({ leadSource: 1 });

// Auto-set follow-up flag based on last activity
leadSchema.pre('save', function(next) {
  const followUpDays = parseInt(process.env.FOLLOW_UP_DAYS) || 3;
  const daysSinceLastContact = Math.floor((Date.now() - this.lastContactDate) / (1000 * 60 * 60 * 24));
  
  if (daysSinceLastContact >= followUpDays && 
      !['closed-won', 'closed-lost'].includes(this.status)) {
    this.followUpFlag = true;
    if (!this.followUpDate) {
      this.followUpDate = new Date();
    }
  }
  
  next();
});

export default mongoose.model('Lead', leadSchema);
