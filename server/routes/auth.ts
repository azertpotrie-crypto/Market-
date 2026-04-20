/**
 * Authentication Routes
 * Handles user registration and login with Supabase Auth + bcrypt
 * Includes full validation for new user fields (region, ville, adresse, age)
 */

import { RequestHandler } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { supabaseAdmin } from "../lib/supabase";
import { RegisterRequest, LoginRequest } from "@shared/api";

// ================================================================
// VALIDATION SCHEMAS
// ================================================================

const RegisterSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  nom: z.string().min(1, "Le nom est requis"),
  prenom: z.string().min(1, "Le prénom est requis"),
  telephone: z.string().min(10, "Le téléphone doit contenir au moins 10 chiffres"),
  region: z.string().min(1, "La région est requise"),
  ville: z.string().min(1, "La ville est requise"),
  adresse: z.string().min(1, "L'adresse est requise"),
  age: z
    .number()
    .int()
    .min(0, "L'âge ne peut pas être négatif")
    .max(11, "Vous devez avoir moins de 12 ans"),
});

const LoginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

// Type for register request
export type RegisterRequestBody = z.infer<typeof RegisterSchema>;
export type LoginRequestBody = z.infer<typeof LoginSchema>;

// ================================================================
// HELPER FUNCTIONS
// ================================================================

/**
 * Hash password with bcrypt
 */
async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verify password against hash
 */
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ================================================================
// ROUTE HANDLERS
// ================================================================

/**
 * Register a new user
 * POST /api/auth/register
 *
 * Body:
 *   - email: string (email format)
 *   - password: string (min 8 chars)
 *   - nom: string
 *   - prenom: string
 *   - telephone: string (Moroccan format preferred)
 *   - region: string (Moroccan region name)
 *   - ville: string (City name)
 *   - adresse: string (Street address)
 *   - age: number (must be < 12)
 *
 * Response:
 *   {
 *     success: boolean,
 *     user?: { id, email, nom, prenom },
 *     token?: string,
 *     error?: string
 *   }
 */
export const handleRegister: RequestHandler = async (req, res) => {
  try {
    console.log("📝 Processing user registration...");

    // Validate input
    const data = RegisterSchema.parse(req.body);

    // Check if email already exists
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("email", data.email)
      .single();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "Cet email est déjà utilisé",
      });
    }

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
        error: authError?.message || "Impossible de créer l'utilisateur",
      });
    }

    const userId = authData.user.id;
    console.log("✅ User created in Auth:", userId);

    // Create user profile in public.users
    const { error: profileError } = await supabaseAdmin
      .from("users")
      .insert([
        {
          id: userId,
          email: data.email,
          nom: data.nom,
          prenom: data.prenom,
          telephone: data.telephone,
          region: data.region,
          ville: data.ville,
          adresse: data.adresse,
          age: data.age,
          role: "user",
        },
      ]);

    if (profileError) {
      console.error("❌ Profile creation error:", profileError);
      // Clean up auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return res.status(500).json({
        success: false,
        error: "Impossible de créer le profil utilisateur",
      });
    }

    console.log("✅ User profile created");

    // Generate session/token
    const { data: sessionData, error: sessionError } = await supabaseAdmin.auth.admin.createSession(
      userId
    );

    if (sessionError || !sessionData.session) {
      console.error("⚠️ Session creation error:", sessionError);
      return res.status(500).json({
        success: false,
        error: "Impossible de créer la session",
      });
    }

    return res.status(201).json({
      success: true,
      user: {
        id: userId,
        email: data.email,
        nom: data.nom,
        prenom: data.prenom,
      },
      token: sessionData.session.access_token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      return res.status(400).json({
        success: false,
        error: firstError.message || "Données d'enregistrement invalides",
      });
    }

    console.error("❌ Registration error:", error);
    return res.status(500).json({
      success: false,
      error: "Erreur lors de l'enregistrement",
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 *
 * Body:
 *   - email: string
 *   - password: string
 *
 * Response:
 *   {
 *     success: boolean,
 *     user?: { id, email, nom, prenom, region, ville },
 *     token?: string,
 *     error?: string
 *   }
 */
export const handleLogin: RequestHandler = async (req, res) => {
  try {
    console.log("🔐 Processing user login...");

    const { email, password } = LoginSchema.parse(req.body);

    // Find user in database
    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("id, email, nom, prenom, region, ville, age")
      .eq("email", email)
      .single();

    if (userError || !user) {
      console.error("❌ User not found:", userError);
      return res.status(401).json({
        success: false,
        error: "Email ou mot de passe incorrect",
      });
    }

    // Authenticate with Supabase Auth
    const { data, error } = await (supabaseAdmin.auth as any).signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      console.error("❌ Login error:", error);
      return res.status(401).json({
        success: false,
        error: "Email ou mot de passe incorrect",
      });
    }

    console.log("✅ User authenticated:", data.user.id);

    return res.json({
      success: true,
      token: data.session.access_token,
      user: {
        id: data.user.id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        region: user.region,
        ville: user.ville,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      return res.status(400).json({
        success: false,
        error: firstError.message || "Données de connexion invalides",
      });
    }

    console.error("❌ Login error:", error);
    return res.status(500).json({
      success: false,
      error: "Erreur lors de la connexion",
    });
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 *
 * Response: { success: boolean }
 */
export const handleLogout: RequestHandler = async (req, res) => {
  try {
    // Logout is primarily client-side (clear token)
    // Server can invalidate the session if needed
    return res.json({
      success: true,
      message: "Déconnexion réussie",
    });
  } catch (error) {
    console.error("❌ Logout error:", error);
    return res.status(500).json({
      success: false,
      error: "Erreur lors de la déconnexion",
    });
  }
};
