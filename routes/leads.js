import express from 'express';
import Joi from 'joi';
import Lead from '../models/Lead.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Validation schemas
const leadSchema = Joi.object({
  name: Joi.string().max(100).required(),
  phone: Joi.string().pattern(/^[\+]?[1-9][\d]{0,15}$/).required(),
  email: Joi.string().email().required(),
  leadSource: Joi.string().valid('website', 'gmb', 'cold-email', 'manual', 'referral', 'social-media').default('manual'),
  serviceType: Joi.string().valid('collision-repair', 'dent-removal', 'paint-work', 'glass-repair', 'detailing', 'other').default('collision-repair'),
  status: Joi.string().valid('new', 'quote-sent', 'follow-up', 'booked', 'closed-won', 'closed-lost').default('new'),
  tags: Joi.array().items(Joi.string().max(30)).default([]),
  notes: Joi.string().max(1000).allow(''),
  estimatedValue: Joi.number().min(0),
  assignedTo: Joi.string().pattern(/^[0-9a-fA-F]{24}$/)
});

const updateLeadSchema = leadSchema.fork(['name', 'phone', 'email'], (schema) => schema.optional());

// Apply auth middleware to all routes
router.use(protect);

// @route   GET /api/leads
// @desc    Get all leads with filtering and pagination
// @access  Private
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      leadSource,
      tags,
      followUpFlag,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) filter.status = status;
    if (leadSource) filter.leadSource = leadSource;
    if (tags) filter.tags = { $in: tags.split(',') };
    if (followUpFlag !== undefined) filter.followUpFlag = followUpFlag === 'true';
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const leads = await Lead.find(filter)
      .populate('assignedTo', 'username email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Lead.countDocuments(filter);

    res.json({
      success: true,
      data: leads,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/leads/stats
// @desc    Get lead statistics
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const stats = await Lead.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$estimatedValue' }
        }
      }
    ]);

    const followUpCount = await Lead.countDocuments({ followUpFlag: true });
    const totalLeads = await Lead.countDocuments();

    res.json({
      success: true,
      data: {
        statusBreakdown: stats,
        followUpCount,
        totalLeads
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/leads/follow-up
// @desc    Get leads that need follow-up
// @access  Private
router.get('/follow-up', async (req, res) => {
  try {
    const leads = await Lead.find({ followUpFlag: true })
      .populate('assignedTo', 'username email')
      .sort({ followUpDate: 1 });

    res.json({
      success: true,
      data: leads
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/leads/:id
// @desc    Get single lead
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'username email');

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.json({
      success: true,
      data: lead
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/leads
// @desc    Create new lead
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { error, value } = leadSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const lead = await Lead.create(value);
    await lead.populate('assignedTo', 'username email');

    res.status(201).json({
      success: true,
      data: lead
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/leads/:id
// @desc    Update lead
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { error, value } = updateLeadSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    // Update lastContactDate if status is changing
    if (value.status) {
      value.lastContactDate = new Date();
      
      // Clear follow-up flag if status is updated
      if (['booked', 'closed-won', 'closed-lost'].includes(value.status)) {
        value.followUpFlag = false;
        value.followUpDate = null;
      }
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      value,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'username email');

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.json({
      success: true,
      data: lead
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/leads/:id
// @desc    Delete lead
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/leads/:id/follow-up
// @desc    Mark lead for follow-up
// @access  Private
router.post('/:id/follow-up', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      {
        followUpFlag: true,
        followUpDate: new Date()
      },
      { new: true }
    ).populate('assignedTo', 'username email');

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: 'Lead not found'
      });
    }

    res.json({
      success: true,
      data: lead
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;
