import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, required: true, trim: true, lowercase: true, index: true },
  price: { type: Number, required: true, min: 0 },
  durationMinutes: { type: Number, required: true, min: 5, max: 1440 },
  isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });
export default mongoose.model("Service", schema);
