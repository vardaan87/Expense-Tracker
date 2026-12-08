const User = require("../models/userModel");

const requirePremium = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["isPremium"],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.isPremium) {
      return res.status(403).json({
        success: false,
        message: "Premium membership is required",
      });
    }

    return next();
  } catch (error) {
    console.error("Could not verify Premium membership:", error);
    return res.status(500).json({
      success: false,
      message: "Could not verify Premium membership",
    });
  }
};

module.exports = requirePremium;
