const express = require('express');
const auth = require('../middleware/auth');
const { submitClaim } = require('../controllers/claimController');

const router = express.Router();

router.post('/', auth, submitClaim);

module.exports = router;
