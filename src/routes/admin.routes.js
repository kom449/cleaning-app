const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const adminController = require('../controllers/admin.controller');

router.get('/admin', requireAuth, requireRole('ADMIN'), adminController.getDashboard);

// Users
router.get('/admin/users', requireAuth, requireRole('ADMIN'), adminController.getUsers);
router.post('/admin/users', requireAuth, requireRole('ADMIN'), adminController.postCreateUser);
router.post('/admin/users/:id/delete', requireAuth, requireRole('ADMIN'), adminController.postDeleteUser);

// Stations
router.get('/admin/stations', requireAuth, requireRole('ADMIN'), adminController.getStations);
router.post('/admin/stations', requireAuth, requireRole('ADMIN'), adminController.postCreateStation);

// Assign worker to station
router.post('/admin/assign', requireAuth, requireRole('ADMIN'), adminController.postAssignUserToStation);

module.exports = router;
