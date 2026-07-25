/**
 * ==========================================================
 * File: controllers/itemController.js
 * Web App: Lost & Found Board
 * Developer:Maryam Shawkat - Member 3, Backend
 * Description: Business logic for the Item entity. Implements
 * create/list/get/edit/disable, ownership restriction on edits,
 * "disable instead of delete", and history/audit logging.
 * ==========================================================
 */

const Item = require('../models/Item');

// ---- helper: push one entry onto an item's history log -----
function addHistory(item, username, action, comment) {
  item.history.push({
    username,
    action,
    date: new Date(),
    comment: comment || ''
  });
}

// ---- POST /items --------------------------------------------

exports.createItem = async (req, res) => {
  try {
    const { title, description, category, location, dateLostFound, status } = req.body;

    const item = new Item({
      title,
      description,
      category,
      location,
      dateLostFound,
      status: status || 'active',
      owner: req.user.id,
      history: []
    });

    addHistory(item, req.user.username, 'created', 'Item created');

    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ---- GET /items -----------------------------------------------

exports.listItems = async (req, res) => {
  try {
    const filter = { status: { $ne: 'disabled' } };

    // Optional query filters: category, status, search text
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;

    const items = await Item.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---- GET /items/:id --------------------------------------------

exports.getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (!req.user) {
      // Anonymous caller: hide the audit trail
      const publicItem = item.toObject();
      delete publicItem.history;
      return res.json(publicItem);
    }

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---- PUT /items/:id --------------------------------------------

exports.updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own items' });
    }

    const { title, description, category, location, dateLostFound, status, comment } = req.body;

    if (title !== undefined) item.title = title;
    if (description !== undefined) item.description = description;
    if (category !== undefined) item.category = category;
    if (location !== undefined) item.location = location;
    if (dateLostFound !== undefined) item.dateLostFound = dateLostFound;
    if (status !== undefined) item.status = status; // e.g. mark "claimed"

    addHistory(item, req.user.username, 'updated', comment || 'Item updated');

    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ---- PATCH /items/:id/disable ------------------------------------

exports.disableItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only disable your own items' });
    }

    item.status = 'disabled';
    addHistory(item, req.user.username, 'disabled', req.body.comment || 'Item disabled by owner');

    await item.save();
    res.json({ message: 'Item disabled', item });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
