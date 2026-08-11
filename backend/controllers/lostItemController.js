const LostItem = require("../models/LostItem");

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

exports.createLostItem = async (req, res) => {
  try {
    const {
      itemName, category, description, location, date, time,
      imageUrl, verificationQuestions = [],
    } = req.body;
    // Legacy verification data is optional now; owner verification is handled on found reports.
    if (typeof verificationQuestions === "string") {
      try { verificationQuestions = JSON.parse(verificationQuestions); } catch { verificationQuestions = []; }
    }

    if (!itemName || !category || !location || !date || !time) {
      return res.status(400).json({ message: "Item name, category, location, date and time are required." });
    }

    const questions = verificationQuestions
      .map((q) => ({
        question: String(q.question || "").trim(),
        answer: String(q.answer || "").trim(),
      }))
      .filter((q) => q.question && q.answer);

    const lostItem = await LostItem.create({
      ownerId: req.user.id,
      itemName: itemName.trim(),
      category,
      description: description?.trim() || "",
      location: location.trim(),
      date,
      time,
      imageUrl: req.file ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` : (imageUrl?.trim() || ""),
      verificationQuestions: questions,
    });

    res.status(201).json({ message: "Lost item reported successfully.", item: lostItem });
  } catch (error) {
    res.status(500).json({ message: "Could not save lost item.", error: error.message });
  }
};

exports.getLostItems = async (req, res) => {
  try {
    const { search, category, location } = req.query;
    const query = {};

    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      query.$or = [{ itemName: rx }, { description: rx }, { location: rx }, { category: rx }];
    }
    if (category && category !== "All") query.category = category;
    if (location) query.location = new RegExp(escapeRegex(location), "i");

    const items = await LostItem.find(query)
      .select("-verificationQuestions")
      .populate("ownerId", "name email")
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch lost items.", error: error.message });
  }
};

exports.getLostItemById = async (req, res) => {
  try {
    const item = await LostItem.findById(req.params.id).select("+verificationQuestions");
    if (!item) return res.status(404).json({ message: "Lost item not found." });

    // Questions are needed for a claimant, but never return their stored answers.
    const safeItem = item.toObject();
    safeItem.verificationQuestions = (safeItem.verificationQuestions || []).map(({ question }) => ({ question }));
    res.json(safeItem);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch lost item.", error: error.message });
  }
};
