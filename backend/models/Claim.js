const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema({
  foundItemId: { type: mongoose.Schema.Types.ObjectId, ref: "FoundItem", required: true },
  claimantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  answers: [
    {
      question: { type: String },
      answer: { type: String }
    }
  ],
  verified: { type: Boolean, default: false },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

claimSchema.index({ foundItemId: 1, claimantId: 1 }, { unique: true });

module.exports = mongoose.model("Claim", claimSchema);
