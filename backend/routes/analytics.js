const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.use(auth);

// @route GET /api/analytics/:projectId - project analytics & reporting data
router.get('/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const tasks = await Task.find({ project: projectId }).populate('assignedTo', 'name avatarColor');

    const statusCounts = { todo: 0, 'in-progress': 0, review: 0, done: 0 };
    const priorityCounts = { low: 0, medium: 0, high: 0, urgent: 0 };
    const perAssignee = {};
    let overdue = 0;
    const now = new Date();

    tasks.forEach((t) => {
      statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
      priorityCounts[t.priority] = (priorityCounts[t.priority] || 0) + 1;

      const key = t.assignedTo ? t.assignedTo.name : 'Unassigned';
      if (!perAssignee[key]) perAssignee[key] = { total: 0, done: 0 };
      perAssignee[key].total += 1;
      if (t.status === 'done') perAssignee[key].done += 1;

      if (t.dueDate && new Date(t.dueDate) < now && t.status !== 'done') overdue += 1;
    });

    const total = tasks.length;
    const completionRate = total > 0 ? Math.round((statusCounts.done / total) * 100) : 0;

    res.json({
      total,
      statusCounts,
      priorityCounts,
      perAssignee,
      overdue,
      completionRate
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
