const express = require("express");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

/*
=========================================
AUTHENTICATED USERS
=========================================
*/

router.get("/user", protect, (req, res) => {
  res.status(200).json({
    message: "User authentication successful",
    user: req.user,
  });
});

/*
=========================================
SPACE OWNER ONLY
=========================================
*/

router.get(
  "/owner",
  protect,
  authorizeRoles("SPACE_OWNER"),
  (req, res) => {
    res.status(200).json({
      message: "Space Owner authorization successful",
      user: req.user,
    });
  }
);

/*
=========================================
ADMIN ONLY
=========================================
*/

router.get(
  "/admin",
  protect,
  authorizeRoles("ADMIN"),
  (req, res) => {
    res.status(200).json({
      message: "Admin authorization successful",
      user: req.user,
    });
  }
);

module.exports = router;