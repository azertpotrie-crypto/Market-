/**
 * Authentication Routes
 * Handles user registration and login with Supabase Auth
 */

import { RequestHandler } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../lib/supabase";
import { RegisterRequest, LoginRequest } from "@shared/api";

// Validation schemas
const RegisterSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  nom: z.string().min(1, "Last name is required"),
  prenom: z.string().min(1, "First name is required"),
  telephone: z.string().optional(),
  ville: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

/**
 * Register a new user
 * POST /api/auth/register
 */
export const handleRegister: RequestHandler = async (req, res) => {
  try {
    console.log("📝 Processing user registration...");
    
    const data = RegisterSchema.parse(req.body);

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      console.error("❌ Auth error:", authError);
      return res.status(400).json({
        success: false,
        error: authError?.message || "Failed to create user",
      });
    }

    const userId = authData.user.id;
    console.log("✅ User created in Auth:", userId);

    // Create user profile in database
    const { error: profileError } = await supabaseAdmin
      .from("users")
      .insert([
        {
          id: userId,
          email: data.email,
          nom: data.nom,
          prenom: data.prenom,
          telephone: data.telephone || null,
          ville: data.ville || null,
          role: "normal",
        },
      ]);

    if (profileError) {
      console.error("❌ Profile creation error:", profileError);
      // Clean up auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return res.status(500).json({
        success: false,
        error: "Failed to create user profile",
      });
    }

    console.log("✅ User profile created");

    return res.json({
      success: true,
      user: {
        id: userId,
        email: data.email,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Invalid registration data",
        details: error.errors,
      });
    }

    console.error("❌ Registration error:", error);
    return res.status(500).json({
      success: false,
      error: "Registration failed",
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const handleLogin: RequestHandler = async (req, res) => {
  try {
    console.log("🔐 Processing user login...");

    const { email, password } = LoginSchema.parse(req.body);

    // Sign in with Supabase Auth using the client
    const { data, error } = await (supabaseAdmin.auth as any).signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      console.error("❌ Login error:", error);
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    console.log("✅ User authenticated:", data.user.id);

    // Get user profile from database
    const { data: user } = await supabaseAdmin
      .from("users")
      .select("id, email, nom, prenom")
      .eq("id", data.user.id)
      .single();

    return res.json({
      success: true,
      token: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email || "",
        nom: user?.nom || "",
        prenom: user?.prenom || "",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Invalid login data",
        details: error.errors,
      });
    }

    console.error("❌ Login error:", error);
    return res.status(500).json({
      success: false,
      error: "Login failed",
    });
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
export const handleLogout: RequestHandler = async (req, res) => {
  try {
    // Logout is client-side (just clear token)
    // But we can verify the token if needed
    return res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Logout failed",
    });
  }
};
