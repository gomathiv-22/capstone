import mongoose from "mongoose";
const schema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true, index: true },
  scheduledAt: { type: Date, required: true },
  timeSlot: { type: String, required: true, trim: true },
  notes: { type: String, trim: true, maxlength: 500, default: "" },
  status: { type: String, enum: ["pending", "confirmed", "completed", "cancelled"], default: "pending", index: true }
}, { timestamps: true });
schema.index(
  { service: 1, scheduledAt: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["pending", "confirmed"] } } }
);
export default mongoose.model("Booking", schema);
