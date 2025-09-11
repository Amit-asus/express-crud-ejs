const fs = require("fs");
const path = require("path");
// const getProductsFromFile = require("../utils/getProductsFromFile"); // unused - remove or use

class Cart {
  static filePath = path.join(__dirname, "..", "data", "cart.json");

  static async addProduct(id, productPrice) {
    const filePath = Cart.filePath;
    const price = Number(productPrice) || 0;

    let cart = { products: [], totalPrice: 0 };

    try {
      const fileContent = await fs.readFile(filePath, "utf8").catch(() => "");
      if (fileContent && fileContent.trim()) {
        try {
          const parsed = JSON.parse(fileContent);
          cart = {
            products: Array.isArray(parsed.products) ? parsed.products : [],
            totalPrice: Number(parsed.totalPrice) || 0,
          };
        } catch (parseErr) {
          console.warn("Cart file contains invalid JSON. Starting fresh cart.");
          cart = { products: [], totalPrice: 0 };
        }
      }
    } catch (err) {
      cart = { products: [], totalPrice: 0 };
    }

    const existingProductIndex = cart.products.findIndex((p) => p.id === id);

    if (existingProductIndex >= 0) {
      cart.products[existingProductIndex].qty =
        (cart.products[existingProductIndex].qty || 0) + 1;
    } else {
      cart.products.push({ id, qty: 1 });
    }

    cart.totalPrice = Number(cart.totalPrice || 0) + price;

    await fs.mkdir(path.dirname(filePath), { recursive: true }).catch(() => {});

    await fs.writeFile(filePath, JSON.stringify(cart, null, 2), "utf8");

    return cart;
  }

  static async deleteProduct(id, priceParam) {
    const filePath = Cart.filePath;

    try {
      // read file (use fs.promises when fs is required as 'fs')
      let fileContent = "";
      try {
        fileContent = await fs.promises.readFile(filePath, "utf8");
      } catch (readErr) {
        // file missing or unreadable -> treat as empty cart
        fileContent = "";
      }

      const parsed =
        fileContent && fileContent.trim().length > 0
          ? JSON.parse(fileContent)
          : { products: [], totalPrice: 0 };

      const products = Array.isArray(parsed.products) ? parsed.products : [];
      let totalPrice = Number(parsed.totalPrice) || 0;

      const productIndex = products.findIndex(
        (p) => String(p.id) === String(id)
      );
      if (productIndex === -1) {
        // product not in cart — nothing to change
        return { products, totalPrice };
      }

      const cartItem = products[productIndex];
      const qty = Number(cartItem.qty) || 1;

      let unitPrice = null;
      if (priceParam != null) {
        unitPrice = Number(priceParam);
      } else if (cartItem.price != null) {
        unitPrice = Number(cartItem.price);
      }

      if (unitPrice == null || Number.isNaN(unitPrice)) {
        throw new Error(`Cannot determine unit price for product id=${id}`);
      }

      const updatedProducts = products.filter(
        (p) => String(p.id) !== String(id)
      );
      const decrement = unitPrice * qty;
      const updatedTotal = Math.max(0, totalPrice - decrement);

      const updatedCart = {
        products: updatedProducts,
        totalPrice: updatedTotal,
      };

      // ensure directory exists, then write file using promise API
      await fs.promises
        .mkdir(path.dirname(filePath), { recursive: true })
        .catch(() => {});
      await fs.promises.writeFile(
        filePath,
        JSON.stringify(updatedCart, null, 2),
        "utf8"
      );

      return updatedCart;
    } catch (err) {
      console.error("Error in Cart.deleteProduct:", err);
      throw err;
    }
  }

  static async getProducts(cb) {
    const filePath = Cart.filePath;

    try {
      const fileContent = await fs.readFile(filePath, "utf8");
      const cart = fileContent.trim()
        ? JSON.parse(fileContent)
        : { products: [], totalPrice: 0 };
      cb(cart);
    } catch (err) {
      cb({ products: [], totalPrice: 0 });
    }
  }

  static async getCart(cb) {
    try {
      await fs.readFile(Cart.filePath, (err, fileContent) => {
        if (err) {
          cb(null);
        } else {
          try {
            const cart = JSON.parse(fileContent);
            cb(cart);
          } catch (parseErr) {
            // JSON invalid or corrupted
            cb(null);
          }
        }
      });
    } catch (error) {
      console.log("error_getCard_inside_static");
    }
  }
}

module.exports = Cart;
