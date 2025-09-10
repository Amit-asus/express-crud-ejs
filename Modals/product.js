const fs = require("fs").promises;
const path = require("path");
const getProductsFromFile = require("../utils/getProductsFromFile");
const Cart = require("./cart");

class Product {
  // keep a single place for the file path
  static filePath = path.join(__dirname, "..", "data", "products.json");

  // constructor: use normal assignments (not comma operator)
  constructor(id, title, imageUrl = "", description = "", price = "") {
    this.id = id;
    this.title = title;
    this.imageUrl = imageUrl;
    this.description = description;
    this.price = price;
    console.log("cons13", { id: this.id });
  }

  // Simple id generator (no external deps)
  static generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  }

  async save() {
    let products = [];

    // ensure directory exists
    try {
      await fs.mkdir(path.dirname(Product.filePath), { recursive: true });
    } catch (err) {
      console.error("error in creating the directory");
    }

    // Read existing products file (if exists & valid)
    try {
      const fileContent = await fs.readFile(Product.filePath, "utf-8");
      if (fileContent && fileContent.trim().length > 0) {
        try {
          const parsed = JSON.parse(fileContent);
          products = Array.isArray(parsed) ? parsed : [];
        } catch (parseErr) {
          console.warn(
            "Warning: products.json contains invalid JSON. Overwriting with a fresh array."
          );
          products = [];
        }
      } else {
        products = [];
      }
    } catch (readErr) {
      products = [];
    }

    if (this.id) {
      const idx = products.findIndex((p) => String(p.id) === String(this.id));
      if (idx !== -1) {
        products[idx] = { ...products[idx], ...this };
      } else {
        products.push(this);
      }
    } else {
      this.id = Product.generateId();
      products.push(this);
    }

    await fs.writeFile(
      Product.filePath,
      JSON.stringify(products, null, 2),
      "utf-8"
    );

    return this;
  }

  static async fetchAll() {
    try {
      const fileContent = await fs.readFile(Product.filePath, "utf-8");
      if (!fileContent || fileContent.trim().length === 0) return [];
      const parsed = JSON.parse(fileContent);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      // If file doesn't exist or JSON is invalid, return empty array
      return [];
    }
  }

  //to find by id
  static findById(id, cb) {
    getProductsFromFile((products) => {
      const product = products.find((p) => p.id == id);
      cb(product);
    });
  }

  //delete
  static async deleteProduct(id) {
    try {
      const fileContent = await fs.readFile(Product.filePath, "utf-8");

      if (!fileContent || fileContent.trim().length === 0) {
        return [];
      }

      const products = JSON.parse(fileContent);
      const productIndex = products.findIndex(
        (p) => String(p.id) === String(id)
      );

      if (productIndex === -1) {
        return products;
      }

      const [removedProduct] = products.splice(productIndex, 1);

      await fs.writeFile(Product.filePath, JSON.stringify(products, null, 2));

      try {
        if (
          removedProduct &&
          removedProduct.price != null &&
          typeof Cart?.deleteProduct === "function"
        ) {
          await Cart.deleteProduct(id, removedProduct.price);
        }
      } catch (cartErr) {
        console.error("Failed to remove product from cart:", cartErr);
      }

      return products;
    } catch (error) {
      console.error("Error deleting the product:", error);
      throw error;
    }
  }
}

module.exports = Product;
