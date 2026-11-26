import { Router } from "express";
import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

const statuses = ["New", "Contacted", "Interested", "Converted", "Lost"];
const sources = ["Website", "Referral", "LinkedIn", "Social media", "Cold call", "Other"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLead(body, partial = false) {
  const errors = {};
  if (!partial || body.fullName !== undefined) {
    if (!body.fullName?.trim()) errors.fullName = "Full name is required.";
    else if (body.fullName.trim().length > 90) errors.fullName = "Name is too long.";
  }
  if (!partial || body.email !== undefined) {
    if (!emailPattern.test(body.email || "")) errors.email = "Enter a valid email address.";
  }
  if (!partial || body.phone !== undefined) {
    if (!body.phone?.trim() || !/^[+\d()\-\s]{7,25}$/.test(body.phone.trim())) errors.phone = "Enter a valid phone number.";
  }
  if (body.status !== undefined && !statuses.includes(body.status)) errors.status = "Choose a valid lead status.";
  if (body.source !== undefined && !sources.includes(body.source)) errors.source = "Choose a valid lead source.";
  return errors;
}

router.get("/", async (req, res, next) => {
  try {
    const { q = "", status = "", source = "" } = req.query;
    const filter = { owner: req.user._id };
    if (statuses.includes(status)) filter.status = status;
    if (sources.includes(source)) filter.source = source;
    if (q.trim()) {
      const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["fullName", "email", "company", "phone"].map(key => ({ [key]: { $regex: safe, $options: "i" } }));
    }
    const leads = await Lead.find(filter).sort({ createdAt: -1 });
    res.json({ leads });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const errors = validateLead(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: "Please check the highlighted fields.", errors });
    const lead = await Lead.create({ ...req.body, owner: req.user._id });
    res.status(201).json({ lead });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid lead ID." });
    const lead = await Lead.findOne({ _id: req.params.id, owner: req.user._id });
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json({ lead });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid lead ID." });
    const errors = validateLead(req.body, true);
    if (Object.keys(errors).length) return res.status(400).json({ message: "Please check the highlighted fields.", errors });
    const allowed = ["fullName", "email", "phone", "company", "source", "status", "followUpDate", "notes"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id }, updates,
      { new: true, runValidators: true }
    );
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json({ lead });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid lead ID." });
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!lead) return res.status(404).json({ message: "Lead not found." });
    res.json({ message: "Lead deleted." });
  } catch (error) { next(error); }
});

export default router;
