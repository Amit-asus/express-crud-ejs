const Product = require("../Modals/product");
const fs = require("fs").promises;
const path = require("path");

/**
 * Helper that reads the products file and passes an array to the callback.
 * - Uses the same Product.filePath so it reads the same file the class uses.
 * - Tolerant: empty file, missing file, or invalid JSON -> callback([]).
 *
 * Usage:
 *   getProductsFromFile(products => { /* work with products array *\/ })
 */
function getProductsFromFile(cb) {
  const filePath = path.join(__dirname, "..", "data", "products.json");

  fs.readFile(filePath, "utf-8")
    .then((fileContent) => {
      if (!fileContent || fileContent.trim().length === 0) {
        // empty file -> nothing saved yet
        return cb([]);
      }

      try {
        const parsed = JSON.parse(fileContent);
        cb(Array.isArray(parsed) ? parsed : []);
      } catch (parseErr) {
        // corrupt JSON -> warn and return empty list
        console.warn(
          "Warning: products.json contains invalid JSON. Returning empty array."
        );
        cb([]);
      }
    })
    .catch((err) => {
      // file missing or read error -> return empty list
      cb([]);
    });
}

module.exports = getProductsFromFile;
