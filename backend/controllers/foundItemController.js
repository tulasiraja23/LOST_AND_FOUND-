const FoundItem = require("../models/FoundItem");

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

exports.createFoundItem = async (req, res) => {
  try {
    let { itemName, category, description, location, date, time, verificationQuestions = [] } = req.body;
    if (typeof verificationQuestions === "string") {
      try { verificationQuestions = JSON.parse(verificationQuestions); } catch { verificationQuestions = []; }
    }

    if (!itemName || !category || !description || !location || !date || !time) {
      return res.status(400).json({ message: "Item name, category, description, location, date and time are required." });
    }

    if (!Array.isArray(verificationQuestions) || verificationQuestions.length < 1) {
      return res.status(400).json({ message: "At least one ownership verification question is required." });
    }

    const questions = verificationQuestions
      .map((q) => ({
        question: String(q.question || "").trim(),
        answer: String(q.answer || "").trim(),
      }))
      .filter((q) => q.question && q.answer);

    if (!questions.length) {
      return res.status(400).json({ message: "Add a verification question and its correct answer." });
    }

    const foundItem = await FoundItem.create({
      reporterId: req.user.id,
      itemName: itemName.trim(),
      category,
      description: description.trim(),
      location: location.trim(),
      date,
      time,
      imageUrl: req.file ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}` : "",
      verificationQuestions: questions,
    });

    res.status(201).json({ message: "Found item reported successfully.", item: foundItem });
  } catch (error) {
    res.status(500).json({ message: "Could not save found item.", error: error.message });
  }
};

exports.getFoundItems = async (req, res) => {
  try {
    const { search, category, location } = req.query;
    const query = {};

    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      query.$or = [{ itemName: rx }, { description: rx }, { location: rx }, { category: rx }];
    }
    if (category && category !== "All") query.category = category;
    if (location) query.location = new RegExp(escapeRegex(location), "i");

    const items = await FoundItem.find(query)
      .select("-verificationQuestions")
      .populate("reporterId", "name email")
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch found items.", error: error.message });
  }
};

exports.getFoundItemById = async (req, res) => {
  try {
    const item = await FoundItem.findById(req.params.id).select("+verificationQuestions");
    if (!item) return res.status(404).json({ message: "Found item not found." });

    const safeItem = item.toObject();
    safeItem.verificationQuestions = (safeItem.verificationQuestions || []).map(({ question }) => ({ question }));
    res.json(safeItem);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch found item.", error: error.message });
  }
};
