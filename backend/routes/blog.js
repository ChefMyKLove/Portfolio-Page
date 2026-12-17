const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const InfoPage = require('../models/InfoPage');
const { requireBlogAdmin } = require('../middleware/blogAuth');

// Lets the editor validate a typed password before opening
router.post('/auth-check', requireBlogAdmin, (req, res) => res.json({ ok: true }));

// --- POSTS ---
router.get('/posts', async (req, res) => {
  try {
    const posts = await Post.find().sort({ date: -1 });
    res.json(posts.map(p => ({ id: p._id.toString(), title: p.title, content: p.content, date: p.date })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/posts', requireBlogAdmin, async (req, res) => {
  try {
    const postData = { title: req.body.title, content: req.body.content };
    if (req.body.date) postData.date = new Date(req.body.date);
    const post = new Post(postData);
    await post.save();
    res.status(201).json({ id: post._id.toString(), title: post.title, content: post.content, date: post.date });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/posts/:id', requireBlogAdmin, async (req, res) => {
  try {
    const update = { title: req.body.title, content: req.body.content };
    if (req.body.date) update.date = new Date(req.body.date);
    const post = await Post.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ id: post._id.toString(), title: post.title, content: post.content, date: post.date });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/posts/:id', requireBlogAdmin, async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- INFO PAGES ---
router.get('/info', async (req, res) => {
  try {
    const pages = await InfoPage.find().sort({ date: -1 });
    res.json(pages.map(p => ({ id: p._id.toString(), name: p.name, body: p.body, date: p.date })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/info', requireBlogAdmin, async (req, res) => {
  try {
    const page = new InfoPage({ name: req.body.name, body: req.body.body });
    await page.save();
    res.status(201).json({ id: page._id.toString(), name: page.name, body: page.body, date: page.date });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/info/:id', requireBlogAdmin, async (req, res) => {
  try {
    const page = await InfoPage.findByIdAndUpdate(req.params.id, { name: req.body.name, body: req.body.body }, { new: true });
    if (!page) return res.status(404).json({ error: 'Info page not found' });
    res.json({ id: page._id.toString(), name: page.name, body: page.body, date: page.date });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/info/:id', requireBlogAdmin, async (req, res) => {
  try {
    const page = await InfoPage.findByIdAndDelete(req.params.id);
    if (!page) return res.status(404).json({ error: 'Info page not found' });
    res.json({ message: 'Info page deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
