
const express = require("express");
const Medicine = require("../models/Medicine");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL MEDICINES
router.get("/", auth, async (req, res) => {
  try {
    const medicines = await Medicine.find({
      userId: req.user.id
    }).sort({ createdAt: -1 });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADD MEDICINE
router.post("/", auth, async (req, res) => {
  try {
    const medicine = await Medicine.create({
      ...req.body,
      userId: req.user.id
    });

    res.status(201).json(medicine);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE MEDICINE
router.put("/:id", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.json({
      message: "Medicine updated successfully",
      medicine
    });
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// MARK AS TAKEN
router.patch("/:id/taken", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id
      },
      { taken: true },
      { new: true }
    );

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.json({
      message: "Medicine marked as taken",
      medicine
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// RESET TAKEN STATUS
router.patch("/:id/reset", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id
      },
      { taken: false },
      { new: true }
    );

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.json(medicine);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE MEDICINE
router.delete("/:id", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.json({
      message: "Medicine deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
