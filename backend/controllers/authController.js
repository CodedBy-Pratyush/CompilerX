// Error rule for all controllers: log the real error on the server
// (console.error, visible in Render logs), but send the user only a
// fixed safe message. Raw error.message can leak database/internal
// details, so it never goes in a response.
const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const { signToken, setAuthCookie, clearAuthCookie } = require("../utils/token");

exports.signUp = async (req, res) => {
  try {
    const { email, pwd, fullName } = req.body;

    const existing = await userModel.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, msg: "Email already exists" });
    }

    // 12 = cost rounds (how slow/strong the hashing is).
    // bcrypt creates a random salt itself and stores it inside
    // the hash, so we do not need a separate genSalt step.
    const hash = await bcrypt.hash(pwd, 12);
    await userModel.create({ email, password: hash, fullName });

    return res.status(200).json({ success: true, msg: "User created successfully" });
  } catch (error) {
    console.error("signUp error:", error);
    return res.status(500).json({ success: false, msg: "Could not create account. Please try again." });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, pwd } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, msg: "User not found" });
    }

    const isMatch = await bcrypt.compare(pwd, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, msg: "Invalid password" });
    }

    const token = signToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      msg: "User logged in successfully",
      user: { id: user._id, fullName: user.fullName, email: user.email },
    });
  } catch (error) {
    console.error("login error:", error);
    return res.status(500).json({ success: false, msg: "Could not log in. Please try again." });
  }
};

exports.logout = async (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ success: true, msg: "Logged out successfully" });
};

exports.me = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, msg: "User not found" });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("me error:", error);
    return res.status(500).json({ success: false, msg: "Could not load your account. Please try again." });
  }
};
