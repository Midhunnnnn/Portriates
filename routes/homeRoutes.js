const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

router.get('/', homeController.getIndex);
router.get('/gallery', homeController.getGallery);
router.get('/pricing', homeController.getPricing);
router.get('/process', homeController.getProcess);
router.get('/artist', homeController.getArtist);
router.get('/api/artwork/:id', homeController.getArtworkDetails);

module.exports = router;
