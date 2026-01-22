const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const cleaningController = require('../controllers/cleaning.controller');

router.get('/', requireAuth, cleaningController.redirectAfterLogin);

router.get('/cleanings/new', requireAuth, cleaningController.getNewCleaning);
router.post('/cleanings', requireAuth, cleaningController.postCreateCleaning);

router.get('/history', requireAuth, cleaningController.getHistory);

router.post('/records/:id/images', requireAuth, cleaningController.uploadImages);

module.exports = router;
