const express = require("express")
const { 
  getProductos, 
  createProducto, 
  updateProducto, 
  deleteProducto,
  buscarProductos
} = require("../controllers/productosController")

const router = express.Router()

// GET /api/productos/buscar?nombre=mouse
router.get("/buscar", buscarProductos)

// GET /api/productos
// GET /api/productos/:id
router.get("/:id?", getProductos)

// POST /api/productos
router.post("/", createProducto)

// PUT /api/productos/:id
router.put("/:id", updateProducto)

// DELETE /api/productos/:id
router.delete("/:id", deleteProducto)

module.exports = router
