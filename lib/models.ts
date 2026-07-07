import mongoose, { type Model } from "mongoose";

const postSchema = new mongoose.Schema(
  {
    uid: { type: String },
    creator: { type: String, default: "Entrepreneurs Woods" },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    contentSnippet: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    views: { type: Number, default: 0 },
    categories: [{ type: String }],
    isoDate: { type: String },
    src: { type: String, default: "EW" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);
postSchema.index({ title: "text", contentSnippet: "text" });
postSchema.index({ categories: 1, createdAt: -1 });
postSchema.index({ views: -1 });

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true },
    type: { type: String, default: "admin" },
  },
  { timestamps: true }
);

const subscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
  },
  { timestamps: true }
);

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "site" },
    navLinks: [
      {
        title: String,
        category: String,
      },
    ],
    tagline: { type: String, default: "Where startup stories take root." },
  },
  { timestamps: true }
);

/* eslint-disable @typescript-eslint/no-explicit-any */
export const Post: Model<any> = mongoose.models.Post || mongoose.model("Post", postSchema);
export const User: Model<any> = mongoose.models.User || mongoose.model("User", userSchema);
export const Subscriber: Model<any> =
  mongoose.models.Subscriber || mongoose.model("Subscriber", subscriberSchema);
export const Setting: Model<any> =
  mongoose.models.Setting || mongoose.model("Setting", settingSchema);
