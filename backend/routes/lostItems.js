const express = require("express");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  createLostItem,
  getLostItems,
  getLostItemById,
} = require("../controllers/lostItemController");

const router = express.Router();

router.get("/", getLostItems);
router.get("/:id", getLostItemById);
router.post("/", auth, upload.single("image"), createLostItem);

module.exports = router;
