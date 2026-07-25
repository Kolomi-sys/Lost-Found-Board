/**
 * ==========================================================
 * File: models/Item.js
 * Web App: Lost & Found Board
 * Developer(s): Maryam Shawkat - Member 3, Backend
 * Description: Mongoose schema/model for a Lost & Found Item.
 * Includes an embedded "history" sub-document array that acts
 * as the audit trail required by the project spec
 * ==========================================================
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// ---- History entry sub-schema -----------------------------

const historyEntrySchema = new Schema(
  {
    username: { type: String, required: true },   // who did it
    action: { type: String, required: true },      // "created" | "updated" | "disabled"
    date: { type: Date, default: Date.now },        // when
    comment: { type: String, default: '' }          // description of the change
  },
  { _id: false }
);

// ---- Main Item schema ---------------------------------------
const itemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Electronics', 'Documents', 'Clothing', 'Accessories', 'Bags', 'Keys', 'Pets', 'Other']
    },
    location: { type: String, required: true }, // where it was lost/found
    dateLostFound: { type: Date, required: true }, // date-based identifier required by spec

    // Status field required by spec (active / completed / closed / expired / cancelled family).
    // "disabled" is used in place of deletion per the project's "no hard delete" rule.
    status: {
      type: String,
      enum: ['active', 'claimed', 'expired', 'disabled'],
      default: 'active'
    },

    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // links item to its creator

    history: [historyEntrySchema] // audit trail
  },
  {
    timestamps: true // adds createdAt / updatedAt automatically -> satisfies "timestamp" requirement
  }
);

module.exports = mongoose.model('Item', itemSchema);
