import mongoose from "mongoose";

const leadSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 90 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 25 },
  company: { type: String, trim: true, maxlength: 100, default: "" },
  source: { type: String, enum: ["Website", "Referral", "LinkedIn", "Social media", "Cold call", "Other"], default: "Website" },
  status: { type: String, enum: ["New", "Contacted", "Interested", "Converted", "Lost"], default: "New" },
  followUpDate: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: 1000, default: "" }
}, { timestamps: true });

leadSchema.index({ owner: 1, createdAt: -1 });
export default mongoose.model("Lead", leadSchema);
