import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "A book needs a title"] },
    genre: { type: String, enum: ["fantasy", "dystopian", "children", "classic"] },
    publishedYear: { type: Number, min: 1000, max: 2100 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "Author" },
  },
  { timestamps: true },
);

export const Book = mongoose.model("Book", bookSchema);
