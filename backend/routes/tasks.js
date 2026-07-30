const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

router.use(auth);

// @route GET /api/tasks?project=<projectId> - all tasks for a project, grouped by status on the client
router.get('/', async (req, res) => {
  try {
    const { project } = req.query;
    if (!project) return res.status(400).json({ message: 'project query param is required' });
    const tasks = await Task.find({ project })
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort({ status: 1, order: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/tasks
router.post('/', async (req, res) => {
  try {
    const { title, description, project, assignedTo, status, priority, startDate, dueDate } = req.body;
    if (!title || !project) return res.status(400).json({ message: 'title and project are required' });

    const countInStatus = await Task.countDocuments({ project, status: status || 'todo' });

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user.id,
      status: status || 'todo',
      priority: priority || 'medium',
      startDate,
      dueDate,
      order: countInStatus
    });
    const populated = await task.populate([
      { path: 'assignedTo', select: 'name email avatarColor' },
      { path: 'createdBy', select: 'name email avatarColor' }
    ]);
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route PUT /api/tasks/:id - update task fields
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    Object.assign(task, req.body);
    await task.save();
    const populated = await task.populate([
      { path: 'assignedTo', select: 'name email avatarColor' },
      { path: 'createdBy', select: 'name email avatarColor' }
    ]);
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route PATCH /api/tasks/:id/move - move a task between kanban columns (drag & drop)
router.patch('/:id/move', async (req, res) => {
  try {
    const { status, order } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.status = status;
    task.order = order;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    await Comment.deleteMany({ task: task._id });
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ----- Comments (team collaboration) -----

// @route GET /api/tasks/:id/comments
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.id })
      .populate('author', 'name email avatarColor')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// @route POST /api/tasks/:id/comments
router.post('/:id/comments', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text is required' });
    const comment = await Comment.create({ task: req.params.id, author: req.user.id, text });
    const populated = await comment.populate('author', 'name email avatarColor');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
