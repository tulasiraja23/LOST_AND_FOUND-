const express = require("express");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const { createFoundItem, getFoundItems, getFoundItemById } = require("../controllers/foundItemController");

const router = express.Router();

router.get("/", getFoundItems);
router.get("/:id", getFoundItemById);
router.post("/", auth, upload.single("image"), createFoundItem);

module.exports = router;
