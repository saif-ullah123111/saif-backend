import { Router, Request, Response } from "express";
import { ProductErrors } from "../common/errors";

const router = Router();
import { ProductModel } from "../models/product";
import { UserModel } from "../models/user";
import { verifyToken } from "./user";

router.get("/", async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalProducts = await ProductModel.countDocuments({});
    const totalPages = Math.ceil(totalProducts / limit);

    // Get paginated products
    const products = await ProductModel.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ 
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Seed default products endpoint
router.post("/seed", async (req: Request, res: Response) => {
  try {
    // Check if products already exist
    const existingProducts = await ProductModel.find({});
    if (existingProducts.length > 0) {
      return res.json({ 
        message: "Products already exist in database", 
        count: existingProducts.length 
      });
    }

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

    const insertedProducts = await ProductModel.insertMany(defaultProducts);

    res.status(201).json({ 
      message: "Default products seeded successfully", 
      count: insertedProducts.length,
      products: insertedProducts 
    });
  } catch (error) {
    console.error("Error seeding products:", error);
    res.status(500).json({ error: "Server error while seeding products" });
  }
});
router.post("/", async (req, res) => {
  try {
    const { productName, description, price, stockQuantity, imageURL, category } = req.body;

    // Validate request body
    if (!productName || !description || !price || !stockQuantity || !imageURL) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Create a new product
    const newProduct = new ProductModel({
      productName,
      description,
      price,
      stockQuantity,
      imageURL,
      category: category || "Electronics",
    });

    // Save to the database
    const savedProduct = await newProduct.save();

    res.status(201).json({ message: "Product created successfully", product: savedProduct });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Server error" });
  }
});
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id,'iddd')
    const { productName, description, price, stockQuantity, imageURL } = req.body;


    // Find and update product
    const updatedProduct = await ProductModel.findByIdAndUpdate(
      id,
      { productName, description, price, stockQuantity, imageURL },
      { new: true } // Return the updated product
    );

    if (!updatedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product updated successfully", product: updatedProduct });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ error: "Server error" });
  }
});


router.post("/checkout", verifyToken, async (req: Request, res: Response) => {
  const { customerID, cartItems } = req.body;
  try {
    const user = await UserModel.findById(customerID);

    const productIDs = Object.keys(cartItems);
    const products = await ProductModel.find({ _id: { $in: productIDs } });

    if (!user) {
      return res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
    }
    if (products.length !== productIDs.length) {
      return res.status(400).json({ type: ProductErrors.NO_PRODUCT_FOUND });
    }

    let totalPrice = 0;
    for (const item in cartItems) {
      const product = products.find((product) => String(product._id) === item);
      if (!product) {
        return res.status(400).json({ type: ProductErrors.NO_PRODUCT_FOUND });
      }

      if (product.stockQuantity < cartItems[item]) {
        return res.status(400).json({ type: ProductErrors.NOT_ENOUGH_STOCK });
      }

      totalPrice += product.price * cartItems[item];
    }

    if (user.availableMoney < totalPrice) {
      return res.status(400).json({ type: ProductErrors.NO_AVAILABLE_MONEY });
    }

    user.availableMoney -= totalPrice;
    user.purchasedItems.push(...productIDs);

    await user.save();
    await ProductModel.updateMany(
      { _id: { $in: productIDs } },
      { $inc: { stockQuantity: -1 } }
    );

    res.json({ purchasedItems: user.purchasedItems });
  } catch (error) {
    console.log(error);
  }
});

router.get(
  "/purchased-items/:customerID",
  verifyToken,
  async (req: Request, res: Response) => {
    const { customerID } = req.params;
    try {
      const user = await UserModel.findById(customerID);

      if (!user) {
        return res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
      }

      const products = await ProductModel.find({
        _id: { $in: user.purchasedItems },
      });

      res.json({ purchasedItems: products });
    } catch (error) {
      res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
    }
  }
);


router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const deletedProduct = await ProductModel.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: "Server error" });
  }
});


router.post("/checkout", verifyToken, async (req: Request, res: Response) => {
  const { customerID, cartItems } = req.body;
  try {
    const user = await UserModel.findById(customerID);

    const productIDs = Object.keys(cartItems);
    const products = await ProductModel.find({ _id: { $in: productIDs } });

    if (!user) {
      return res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
    }
    if (products.length !== productIDs.length) {
      return res.status(400).json({ type: ProductErrors.NO_PRODUCT_FOUND });
    }

    let totalPrice = 0;
    for (const item in cartItems) {
      const product = products.find((product) => String(product._id) === item);
      if (!product) {
        return res.status(400).json({ type: ProductErrors.NO_PRODUCT_FOUND });
      }

      if (product.stockQuantity < cartItems[item]) {
        return res.status(400).json({ type: ProductErrors.NOT_ENOUGH_STOCK });
      }

      totalPrice += product.price * cartItems[item];
    }

    if (user.availableMoney < totalPrice) {
      return res.status(400).json({ type: ProductErrors.NO_AVAILABLE_MONEY });
    }

    user.availableMoney -= totalPrice;
    user.purchasedItems.push(...productIDs);

    await user.save();
    await ProductModel.updateMany(
      { _id: { $in: productIDs } },
      { $inc: { stockQuantity: -1 } }
    );

    res.json({ purchasedItems: user.purchasedItems });
  } catch (error) {
    console.log(error);
  }
});

router.get(
  "/purchased-items/:customerID",
  verifyToken,
  async (req: Request, res: Response) => {
    const { customerID } = req.params;
    try {
      const user = await UserModel.findById(customerID);

      if (!user) {
        return res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
      }

      const products = await ProductModel.find({
        _id: { $in: user.purchasedItems },
      });

      res.json({ purchasedItems: products });
    } catch (error) {
      res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
    }
  }
);

export { router as productRouter };
