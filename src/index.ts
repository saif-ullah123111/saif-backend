import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { userRouter } from "./routes/user";
import { productRouter } from "./routes/product";
import { paymentRouter } from "./routes/payment";

const app = express();

// Increase body size limit to handle base64 image uploads (50MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use("/auth", userRouter);
app.use("/products", productRouter);
app.use("/payment", paymentRouter);

const dbPassword = process.env.DB_PASSWORD;
if (!dbPassword) {
  console.error("ERROR: DB_PASSWORD environment variable is not set!");
  console.error("Please create a .env file in the server directory with: DB_PASSWORD=your_actual_password");
  process.exit(1);
}

mongoose.connect(
  `mongodb+srv://ali309muhammed_db_user:${dbPassword}@cluster0.j0jgk11.mongodb.net/ecommerce?appName=Cluster0`
).catch((error) => {
  console.error("❌ MongoDB connection error:", error);
  process.exit(1);
});

// Auto-seed products on server start if database is empty
const seedDefaultProducts = async () => {
  try {
    const { ProductModel } = await import("./models/product");
    const existingProducts = await ProductModel.find({});
    
    if (existingProducts.length === 0) {
      const defaultProducts = [
        {
          productName: "Wireless Bluetooth Headphones",
          description: "Premium noise-cancelling wireless headphones with 30-hour battery life and crystal-clear sound quality. Perfect for music lovers and professionals.",
          price: 129.99,
          stockQuantity: 50,
          imageURL: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
          category: "Audio",
          brand: "SoundMax",
          rating: 4.5,
          reviews: 128,
          discount: 15,
          tags: ["wireless", "noise-cancelling", "premium"]
        },
        {
          productName: "Smart Watch Pro",
          description: "Feature-rich smartwatch with fitness tracking, heart rate monitor, GPS, and smartphone notifications. Water-resistant design.",
          price: 249.99,
          stockQuantity: 30,
          imageURL: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
          category: "Wearables",
          brand: "TechWatch",
          rating: 4.8,
          reviews: 256,
          discount: 0,
          tags: ["smartwatch", "fitness", "gps"]
        },
        {
          productName: "Laptop Stand Aluminum",
          description: "Ergonomic aluminum laptop stand that improves posture and increases desk space. Adjustable height and angle for maximum comfort.",
          price: 49.99,
          stockQuantity: 75,
          imageURL: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=500&fit=crop",
          category: "Accessories",
          brand: "ErgoDesk",
          rating: 4.6,
          reviews: 89,
          discount: 10,
          tags: ["ergonomic", "adjustable", "aluminum"]
        },
        {
          productName: "Mechanical Keyboard RGB",
          description: "Gaming mechanical keyboard with RGB backlighting, cherry MX switches, and programmable keys. Perfect for gaming and typing.",
          price: 89.99,
          stockQuantity: 40,
          imageURL: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500&h=500&fit=crop",
          category: "Peripherals",
          brand: "GameTech",
          rating: 4.7,
          reviews: 312,
          discount: 20,
          tags: ["gaming", "rgb", "mechanical"]
        },
        {
          productName: "Wireless Mouse Ergonomic",
          description: "Comfortable ergonomic wireless mouse with precision tracking, long battery life, and silent clicks. Great for work and gaming.",
          price: 34.99,
          stockQuantity: 60,
          imageURL: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&h=500&fit=crop",
          category: "Peripherals",
          brand: "ErgoDesk",
          rating: 4.4,
          reviews: 167,
          discount: 0,
          tags: ["wireless", "ergonomic", "precision"]
        },
        {
          productName: "USB-C Hub Multiport",
          description: "7-in-1 USB-C hub with HDMI, USB 3.0 ports, SD card reader, and power delivery. Compatible with MacBook, iPad, and more.",
          price: 39.99,
          stockQuantity: 55,
          imageURL: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=500&fit=crop",
          category: "Accessories",
          brand: "ConnectPro",
          rating: 4.3,
          reviews: 94,
          discount: 5,
          tags: ["usb-c", "multiport", "adapter"]
        },
        {
          productName: "Portable External SSD 1TB",
          description: "Fast and reliable 1TB external SSD with USB 3.2 Gen 2. Perfect for backups, file transfers, and expanding storage.",
          price: 119.99,
          stockQuantity: 25,
          imageURL: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=500&h=500&fit=crop",
          category: "Storage",
          brand: "DataDrive",
          rating: 4.9,
          reviews: 203,
          discount: 25,
          tags: ["ssd", "portable", "storage"]
        },
        {
          productName: "Webcam HD 1080p",
          description: "Professional HD 1080p webcam with auto-focus, built-in microphone, and privacy shutter. Ideal for video calls and streaming.",
          price: 79.99,
          stockQuantity: 35,
          imageURL: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=500&fit=crop",
          category: "Peripherals",
          brand: "VideoPro",
          rating: 4.5,
          reviews: 145,
          discount: 0,
          tags: ["webcam", "hd", "streaming"]
        },
        {
          productName: "Desk Lamp LED",
          description: "Modern LED desk lamp with adjustable brightness, color temperature control, and USB charging port. Eye-friendly lighting.",
          price: 44.99,
          stockQuantity: 45,
          imageURL: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&h=500&fit=crop",
          category: "Accessories",
          brand: "LightWorks",
          rating: 4.2,
          reviews: 78,
          discount: 15,
          tags: ["led", "desk", "lighting"]
        },
        {
          productName: "Phone Stand Adjustable",
          description: "Adjustable phone stand with 360-degree rotation and stable base. Compatible with all smartphones and tablets.",
          price: 19.99,
          stockQuantity: 80,
          imageURL: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop",
          category: "Accessories",
          brand: "MobilePro",
          rating: 4.1,
          reviews: 56,
          discount: 0,
          tags: ["phone", "stand", "adjustable"]
        },
        {
          productName: "Cable Management Box",
          description: "Sleek cable management box to organize and hide all your cables. Keeps your desk clean and clutter-free.",
          price: 24.99,
          stockQuantity: 50,
          imageURL: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop",
          category: "Accessories",
          brand: "OrganizeIt",
          rating: 4.0,
          reviews: 42,
          discount: 0,
          tags: ["cable", "organization", "desk"]
        },
        {
          productName: "Monitor Stand with Drawer",
          description: "Wooden monitor stand with built-in drawer for storage. Raises your monitor to eye level and organizes your workspace.",
          price: 59.99,
          stockQuantity: 30,
          imageURL: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=500&fit=crop",
          category: "Accessories",
          brand: "ErgoDesk",
          rating: 4.4,
          reviews: 67,
          discount: 12,
          tags: ["monitor", "stand", "storage"]
        }
      ];
      
      const result = await ProductModel.insertMany(defaultProducts);
      console.log(`✅ Default products seeded successfully! Inserted ${result.length} products.`);
    } else {
      console.log(`ℹ️  Database already contains ${existingProducts.length} products`);
    }
  } catch (error) {
    console.error("❌ Error seeding products:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
      console.error("Stack trace:", error.stack);
    }
  }
};

// Wait for MongoDB connection, then seed
mongoose.connection.once("open", async () => {
  console.log("✅ Connected to MongoDB");
  await seedDefaultProducts();
});

// Handle connection errors
mongoose.connection.on("error", (error) => {
  console.error("❌ MongoDB connection error:", error);
});

app.listen(3001, () => console.log("🚀 Server started on port 3001"));
