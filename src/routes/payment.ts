import { Router, Request, Response } from "express";
import Stripe from "stripe";
import { verifyToken } from "./user";
import { ProductModel } from "../models/product";
import { UserModel } from "../models/user";
import { ProductErrors } from "../common/errors";

const router = Router();

// Initialize Stripe
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  console.error("ERROR: STRIPE_SECRET_KEY environment variable is not set!");
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

// Create payment intent endpoint
router.post("/create-payment-intent", verifyToken, async (req: Request, res: Response) => {
  try {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    const { customerID, cartItems } = req.body;

    // Validate user exists
    const user = await UserModel.findById(customerID);
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // Get products and calculate total
    const productIDs = Object.keys(cartItems);
    const products = await ProductModel.find({ _id: { $in: productIDs } });

    if (products.length !== productIDs.length) {
      return res.status(400).json({ error: "Some products not found" });
    }

    let totalPrice = 0;
    for (const item in cartItems) {
      const product = products.find((product) => String(product._id) === item);
      if (!product) {
        return res.status(400).json({ error: "Product not found" });
      }

      if (product.stockQuantity < cartItems[item]) {
        return res.status(400).json({ type: ProductErrors.NOT_ENOUGH_STOCK });
      }

      totalPrice += product.price * cartItems[item];
    }

    // Convert to cents (Stripe uses smallest currency unit)
    const amountInCents = Math.round(totalPrice * 100);

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: "usd",
      metadata: {
        customerID: customerID,
        cartItems: JSON.stringify(cartItems),
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: totalPrice,
    });
  } catch (error) {
    console.error("Error creating payment intent:", error);
    res.status(500).json({ error: "Failed to create payment intent" });
  }
});

// Confirm payment and complete checkout
router.post("/confirm-payment", verifyToken, async (req: Request, res: Response) => {
  try {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe is not configured" });
    }

    const { paymentIntentId, customerID, cartItems } = req.body;

    // Verify payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return res.status(400).json({ error: "Payment not completed" });
    }

    // Get user
    const user = await UserModel.findById(customerID);
    if (!user) {
      return res.status(400).json({ type: ProductErrors.NO_USERS_FOUND });
    }

    // Get products
    const productIDs = Object.keys(cartItems);
    const products = await ProductModel.find({ _id: { $in: productIDs } });

    if (products.length !== productIDs.length) {
      return res.status(400).json({ type: ProductErrors.NO_PRODUCT_FOUND });
    }

    // Validate stock again
    for (const item in cartItems) {
      const product = products.find((product) => String(product._id) === item);
      if (!product) {
        return res.status(400).json({ type: ProductErrors.NO_PRODUCT_FOUND });
      }

      if (product.stockQuantity < cartItems[item]) {
        return res.status(400).json({ type: ProductErrors.NOT_ENOUGH_STOCK });
      }
    }

    // Calculate total
    let totalPrice = 0;
    for (const item in cartItems) {
      const product = products.find((product) => String(product._id) === item);
      totalPrice += product.price * cartItems[item];
    }

    // Update user and products (complete the purchase)
    user.purchasedItems.push(...productIDs);
    await user.save();

    // Update stock quantities
    await ProductModel.updateMany(
      { _id: { $in: productIDs } },
      { $inc: { stockQuantity: -1 } }
    );

    res.json({
      success: true,
      purchasedItems: user.purchasedItems,
      paymentIntentId: paymentIntentId,
    });
  } catch (error) {
    console.error("Error confirming payment:", error);
    res.status(500).json({ error: "Failed to confirm payment" });
  }
});

export { router as paymentRouter };

