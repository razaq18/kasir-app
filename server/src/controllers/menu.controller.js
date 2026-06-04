import prisma from "../lib/prisma.js";

/**
 * GET semua menu — untuk kasir (hanya yang tersedia)
 */
export const getMenus = async (req, res) => {
  try {
    const menus = await prisma.menu.findMany({
      where: { isAvailable: true }, // hanya menu aktif
      orderBy: { category: "asc" }, // urut per kategori
    });

    return res.json(menus);
  } catch (error) {
    console.error("Error getMenus:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * GET semua menu — untuk admin (termasuk non-aktif)
 */
export const getAllMenus = async (req, res) => {
  try {
    const menus = await prisma.menu.findMany({
      orderBy: [
        { category: "asc" },
        { name: "asc" },
      ],
    });

    return res.json(menus);
  } catch (error) {
    console.error("Error getAllMenus:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * POST buat menu baru — hanya admin
 */
export const createMenu = async (req, res) => {
  try {
    const { name, price, category, imageUrl } = req.body;

    // validasi input
    if (!name || !price || !category) {
      return res.status(400).json({
        message: "Nama, harga, dan kategori wajib diisi",
      });
    }

    const menu = await prisma.menu.create({
      data: {
        name,
        price: parseFloat(price),
        category,
        imageUrl,
      },
    });

    return res.status(201).json(menu);
  } catch (error) {
    console.error("Error createMenu:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * PUT update menu — hanya admin
 */
export const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };

    // convert price jika ada
    if (data.price !== undefined) {
      data.price = parseFloat(data.price);
    }

    const menu = await prisma.menu.update({
      where: { id },
      data,
    });

    return res.json(menu);
  } catch (error) {
    console.error("Error updateMenu:", error);

    // handle data tidak ditemukan
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Menu tidak ditemukan" });
    }

    return res.status(500).json({ message: "Internal server error" });
  }
};