/**
 * ==========================================================
 * File: routes/itemRoutes.js
 * Web App: Lost & Found Board
 * Developer(s): Maryam Shawkat- Member 3, Backend
 * Description: Express routes for the Item entity. Splits
 * public (no token) endpoints from secure (token required)
 * endpoints.
 * ==========================================================
 */

const express = require('express');
const router = express.Router();

const itemController = require('../controllers/itemController');
const { requireAuth } = require('../middleware/auth');

// ---- Public routes (anonymous access) ----
router.get('/items', itemController.listItems);       // list active items
router.get('/items/:id', itemController.getItem);      // view a single item

// ---- Secure routes (JWT required) ----
router.post('/items', requireAuth, itemController.createItem);           // create item
router.put('/items/:id', requireAuth, itemController.updateItem);        // edit own item
router.patch('/items/:id/disable', requireAuth, itemController.disableItem); // disable own item

module.exports = router; 
        