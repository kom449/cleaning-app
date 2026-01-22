const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public.controller');

router.get('/view/:token', publicController.getTokenView);

module.exports = router;
