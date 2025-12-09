import { Schema, model } from "mongoose";

export interface IProduct {
  productName: string;
  price: number;
  description: string;
  stockQuantity: number;
  imageURL: string;
  category?: string;
  brand?: string;
  rating?: number;
  reviews?: number;
  discount?: number;
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const ProductSchema = new Schema<IProduct>({
  productName: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  stockQuantity: { type: Number, required: true },
  imageURL: { type: String, required: true },
  category: { type: String, default: "Electronics" },
  brand: { type: String, default: "" },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: { type: Number, default: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

ProductSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export const ProductModel = model<IProduct>("product", ProductSchema);
