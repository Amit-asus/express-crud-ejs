const db = require("../utils/database");
const getProductsFromFile = require("../utils/getProductsFromFile");
const Cart = require("./cart");
const fs = require("fs").promises;
const path = require("path");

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
    try {
      const [result] = await db.execute(
        "INSERT INTO products (title, price, description, imageUrl) VALUES (?, ?, ?, ?)",
        [this.title, this.price, this.description, this.imageUrl]
      );

      return result.insertId;
    } catch (error) {
      console.error("Error saving product:", error);
      throw error; // let the caller decide how to handle it
    }
  }

  static async fetchAll() {
    try {
      return db.execute("SELECT * FROM products");
    } catch (err) {
      console.log("error in the fetchAll function in product modal", err);
      return [];
    }
  }

  //to find by id
  static async findById(id, cb) {
    try {
      const [rows] = await db.execute("SELECT * FROM products WHERE id = ?", [
        id,
      ]);
      return rows.length ? rows[0] : null;
    } catch (error) {
      console.error("DB error in Product.findById:", err);
      throw err;
    }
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
