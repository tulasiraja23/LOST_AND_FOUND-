const FoundItem = require("../models/FoundItem");
const Claim = require("../models/Claim");

function normalizeAnswer(value = "") {
  return String(value)
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\s.,!?;:]+|[\s.,!?;:]+$/g, "");
}

exports.submitClaim = async (req, res) => {
  try {
    const { foundItemId, answers } = req.body;

    if (!foundItemId || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        message: "Missing ownership verification data.",
        verified: false,
      });
    }

    // IMPORTANT:
    // verificationQuestions and their `answer` field are both marked
    // select:false in the Mongoose schema. Query the MongoDB collection
    // directly here so the private answer is definitely available for
    // comparison without ever being returned to the client.
    const foundItem = await FoundItem.collection.findOne(
      { _id: new (require("mongoose").Types.ObjectId)(foundItemId) },
      { projection: { reporterId: 1, verificationQuestions: 1 } }
    );

    if (!foundItem) {
      return res.status(404).json({
        message: "Found item not found.",
        verified: false,
      });
    }

    if (String(foundItem.reporterId) === String(req.user.id)) {
      return res.status(400).json({
        message: "You cannot claim an item you reported as found.",
        verified: false,
      });
    }

    const expected = Array.isArray(foundItem.verificationQuestions)
      ? foundItem.verificationQuestions
      : [];

    if (!expected.length) {
      return res.status(400).json({
        message: "This item has no ownership verification question configured.",
        verified: false,
      });
    }

    let claim = await Claim.findOne({
      foundItemId,
      claimantId: req.user.id,
    });

    if (claim?.verified) {
      return res.status(409).json({
        message: "Ownership is already verified for your account.",
        verified: true,
        attempts: claim.attempts,
      });
    }

    if (!claim) {
      claim = new Claim({
        foundItemId,
        claimantId: req.user.id,
        attempts: 0,
      });
    }

    if (claim.attempts >= 3) {
      return res.status(403).json({
        message: "Maximum verification attempts reached.",
        verified: false,
        attempts: claim.attempts,
      });
    }

    if (answers.length !== expected.length) {
      return res.status(400).json({
        message: `Please answer all ${expected.length} verification question${expected.length === 1 ? "" : "s"}.`,
        verified: false,
        attempts: claim.attempts,
      });
    }

    // Compare answers by position. The private expected answer comes only
    // from the database and is never sent to the frontend.
    const correct = expected.every((question, index) => {
      const expectedAnswer = normalizeAnswer(question.answer);
      const providedAnswer = normalizeAnswer(answers[index]?.answer);

      return (
        expectedAnswer.length > 0 &&
        providedAnswer.length > 0 &&
        expectedAnswer === providedAnswer
      );
    });

    claim.attempts += 1;
    claim.answers = answers.map((answer, index) => ({
      question: expected[index]?.question || answer?.question || "",
      // Store what the claimant entered for audit/history. This value is
      // never exposed by the public found-item endpoint.
      answer: String(answer?.answer || "").trim(),
    }));
    claim.verified = correct;

    await claim.save();

    if (correct) {
      return res.json({
        message:
          "Ownership verified successfully! The finder can now identify you as the authorized owner.",
        verified: true,
        attempts: claim.attempts,
      });
    }

    const remaining = 3 - claim.attempts;

    return res.status(400).json({
      message:
        remaining > 0
          ? `Verification failed. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
          : "Verification failed. No more attempts left.",
      verified: false,
      attempts: claim.attempts,
    });
  } catch (error) {
    console.error("Ownership verification error:", error);
    return res.status(500).json({
      message: "Ownership verification failed.",
      verified: false,
    });
  }
};
