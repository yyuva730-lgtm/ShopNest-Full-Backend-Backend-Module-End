
const Order = require("../models/Order");

// Create order
exports.createOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Order items are required",
      });
    }

    const validItems = items.every(
      item =>
        item.name &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item.price) &&
        item.price >= 0
    );

    if (!validItems) {
      return res.status(400).json({
        message: "Invalid order items",
      });
    }

    const totalAmount = items.reduce(
      (total, item) =>
        total + item.quantity * item.price,
      0
    );

    const order = await Order.create({
      userId: req.user.id,
      items,
      totalAmount,
    });

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    next(error);
  }
};

// Get logged-in user's orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    }).populate("userId", "name email");

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// Update order status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["pending", "shipped", "delivered"].includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    next(error);
  }
};
