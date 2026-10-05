const express = require("express");
const { getFavorites, addFavorite, removeFavorite } = require("../controllers/favoriteController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();
router.use(protect, authorizeRoles("USER"));
router.get("/", getFavorites);
router.put("/:workspaceId", addFavorite);
router.delete("/:workspaceId", removeFavorite);

module.exports = router;