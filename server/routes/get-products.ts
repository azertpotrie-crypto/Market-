/**
 * Products Routes
 * Fetch products from Supabase
 */

import { RequestHandler } from "express";
import { supabaseAdmin } from "../lib/supabase";

/**
 * GET /api/products
 * Get all products, optionally filtered by category
 */
export const getAllProducts: RequestHandler = async (req, res) => {
  try {
    const { category } = req.query;
    
    console.log("📦 Fetching products...", { category });

    let query = supabaseAdmin.from("products").select("*");

    // Filter by category if provided
    if (category && typeof category === "string") {
      query = query.eq("category", category);
    }

    const { data, error } = await query;

    if (error) {
      console.error("❌ Error fetching products:", error);
      return res.status(500).json({
        success: false,
        error: "Failed to fetch products",
      });
    }

    console.log(`✅ Fetched ${data?.length || 0} products`);

    return res.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error("❌ Server error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

/**
 * GET /api/products/:id
 * Get a single product by ID
 */
export const getProductById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log("📦 Fetching product:", id);

    const { data, error } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("❌ Error fetching product:", error);
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    console.log("✅ Product fetched");

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("❌ Server error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};
