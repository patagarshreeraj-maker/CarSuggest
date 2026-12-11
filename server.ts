import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });
dotenv.config();

// ─── Supabase Backend Client ──────────────────────────────────────
// Accept the value copied from the dashboard even when it includes a path
// such as "/rest/v1/" — the SDK needs the bare project origin.
const SUPABASE_URL = (process.env.SUPABASE_URL || '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/rest\/v1$/, '');
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

let supabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient | null {
  if (!supabase && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    console.log('✅ Supabase connected');
  }
  return supabase;
}

function createAuthClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function toAuthUser(user: any) {
  return {
    id: user.id,
    email: user.email || '',
    phone: user.phone || null,
    fullName: user.user_metadata?.full_name || user.user_metadata?.name || '',
    avatarUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
    createdAt: user.created_at
  };
}

function publicAppUrl(): string {
  return (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
}

interface AuthenticatedRequest extends Request {
  authUser?: { id: string; email?: string; [key: string]: any };
  authToken?: string;
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const sb = getSupabase();
  if (!sb) return res.status(503).json({ error: 'Auth service not configured' });

  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  }
  const token = authHeader.slice(7);

  try {
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    req.authUser = data.user;
    req.authToken = token;
    next();
  } catch {
    return res.status(401).json({ error: 'Token verification failed' });
  }
}

let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

export async function createApp() {
  const app = express();

  app.use(express.json());

  // 1. Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', supabase: !!getSupabase(), time: new Date().toISOString() });
  });

  // ═══════════════════════════════════════════════════════════════
  //  AUTH ROUTES (Supabase Auth, backend-only)
  // ═══════════════════════════════════════════════════════════════

  // Sign Up
  app.post('/api/auth/signup', async (req: Request, res: Response) => {
    const authClient = createAuthClient();
    if (!authClient) return res.status(503).json({ error: 'Auth service not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local' });

    const { email, password, fullName } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    try {
      const { data, error } = await authClient.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName || '' } }
      });

      if (error) return res.status(400).json({ error: error.message });

      if (data.user) {
        const db = getSupabase();
        if (db) {
          // The auth.users trigger also creates this row; a failure here must
          // not fail a sign-up that Supabase already completed.
          const { error: profileError } = await db.from('profiles').upsert({
            id: data.user.id,
            email,
            full_name: fullName || '',
            updated_at: new Date().toISOString()
          });
          if (profileError) {
            console.error('Profile upsert skipped:', profileError.message);
          }
        }
      }

      return res.json({
        user: data.user ? {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name || fullName,
          createdAt: data.user.created_at
        } : null,
        session: data.session ? {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at
        } : null,
        needsConfirmation: !data.session
      });
    } catch (err: any) {
      console.error('Signup error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Sign In
  app.post('/api/auth/signin', async (req: Request, res: Response) => {
    const authClient = createAuthClient();
    if (!authClient) return res.status(503).json({ error: 'Auth service not configured' });

    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    try {
      const { data, error } = await authClient.auth.signInWithPassword({ email, password });
      if (error) return res.status(401).json({ error: error.message });

      return res.json({
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name || '',
          avatarUrl: data.user.user_metadata?.avatar_url || null,
          createdAt: data.user.created_at
        },
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at
        }
      });
    } catch (err: any) {
      console.error('Signin error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Refresh Token
  app.post('/api/auth/refresh', async (req: Request, res: Response) => {
    const authClient = createAuthClient();
    if (!authClient) return res.status(503).json({ error: 'Auth service not configured' });

    const { refresh_token } = req.body;
    if (!refresh_token) return res.status(400).json({ error: 'refresh_token is required' });

    try {
      const { data, error } = await authClient.auth.refreshSession({ refresh_token });
      if (error || !data.session) return res.status(401).json({ error: error?.message || 'Refresh failed' });

      return res.json({
        user: {
          id: data.user!.id,
          email: data.user!.email,
          fullName: data.user!.user_metadata?.full_name || '',
          avatarUrl: data.user!.user_metadata?.avatar_url || null,
          createdAt: data.user!.created_at
        },
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at
        }
      });
    } catch {
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get Current User (protected)
  app.get('/api/auth/me', requireAuth as any, (req: AuthenticatedRequest, res: Response) => {
    const u = req.authUser!;
    return res.json({
      user: {
        id: u.id,
        email: u.email,
        fullName: u.user_metadata?.full_name || '',
        avatarUrl: u.user_metadata?.avatar_url || null,
        createdAt: u.created_at
      }
    });
  });

  // Sign Out
  app.post('/api/auth/signout', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'Auth service not configured' });
    const token = req.authToken;
    if (!token) return res.status(401).json({ error: 'Missing token' });
    try {
      const { error } = await sb.auth.admin.signOut(token);
      if (error) {
        return res.status(error.status || 400).json({ error: error.message });
      }
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Sign-out failed' });
    }
  });

  // ─── Public auth configuration (URL + publishable anon key) ────
  // The anon key is designed to be public and is required by the browser
  // for the Google OAuth redirect flow. The service-role key never leaves
  // the server.
  app.get('/api/auth/config', (_req: Request, res: Response) => {
    res.json({
      configured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
      url: SUPABASE_URL || null,
      anonKey: process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || null,
      appUrl: publicAppUrl()
    });
  });

  // Exchange a Supabase session obtained in the browser (Google OAuth, phone
  // OTP) for the app's own normalized user object.
  app.post('/api/auth/session', async (req: Request, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'Auth service not configured' });

    const { access_token, refresh_token } = req.body || {};
    if (!access_token) return res.status(400).json({ error: 'access_token is required' });

    try {
      const { data, error } = await sb.auth.getUser(access_token);
      if (error || !data.user) {
        return res.status(401).json({ error: 'This sign-in link has expired. Please try again.' });
      }

      const user = toAuthUser(data.user);

      // Keep the profile row in sync for OAuth / phone accounts
      await sb.from('profiles').upsert({
        id: user.id,
        email: user.email || null,
        phone: user.phone,
        full_name: user.fullName,
        avatar_url: user.avatarUrl,
        updated_at: new Date().toISOString()
      }).then(() => undefined, () => undefined);

      return res.json({
        user,
        session: { access_token, refresh_token: refresh_token || null }
      });
    } catch (err: any) {
      console.error('Session exchange error:', err);
      return res.status(500).json({ error: 'Could not complete sign-in' });
    }
  });

  // ─── Phone OTP (Supabase Phone Auth, server-side) ──────────────
  app.post('/api/auth/phone/send-otp', async (req: Request, res: Response) => {
    const authClient = createAuthClient();
    if (!authClient) return res.status(503).json({ error: 'Auth service not configured' });

    const { phone } = req.body || {};
    if (!phone || !/^\+[1-9]\d{7,14}$/.test(String(phone))) {
      return res.status(400).json({ error: 'Enter a valid phone number with country code' });
    }

    try {
      const { error } = await authClient.auth.signInWithOtp({
        phone: String(phone),
        options: { shouldCreateUser: true }
      });
      if (error) return res.status(400).json({ error: error.message });
      return res.json({ success: true });
    } catch (err: any) {
      console.error('Phone OTP error:', err);
      return res.status(500).json({ error: 'Could not send the verification code' });
    }
  });

  app.post('/api/auth/phone/verify-otp', async (req: Request, res: Response) => {
    const authClient = createAuthClient();
    if (!authClient) return res.status(503).json({ error: 'Auth service not configured' });

    const { phone, token } = req.body || {};
    if (!phone || !token) return res.status(400).json({ error: 'Phone number and code are required' });

    try {
      const { data, error } = await authClient.auth.verifyOtp({
        phone: String(phone),
        token: String(token),
        type: 'sms'
      });
      if (error || !data.session) {
        return res.status(401).json({ error: error?.message || 'That code is invalid or has expired' });
      }
      return res.json({
        user: toAuthUser(data.user),
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at
        }
      });
    } catch (err: any) {
      console.error('Phone verify error:', err);
      return res.status(500).json({ error: 'Could not verify the code' });
    }
  });

  // ─── Password recovery ─────────────────────────────────────────
  app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
    const authClient = createAuthClient();
    if (!authClient) return res.status(503).json({ error: 'Auth service not configured' });

    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email is required' });

    try {
      // Always answer with success so the endpoint cannot be used to test
      // whether an email address has an account.
      await authClient.auth.resetPasswordForEmail(String(email), {
        redirectTo: `${publicAppUrl()}/reset-password`
      });
    } catch (err) {
      console.error('Password reset request error:', err);
    }
    return res.json({ success: true });
  });

  app.post('/api/auth/reset-password', async (req: Request, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'Auth service not configured' });

    const { access_token, password } = req.body || {};
    if (!access_token) return res.status(400).json({ error: 'Reset link is missing its token' });
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    try {
      // The recovery access token proves control of the email address
      const { data, error } = await sb.auth.getUser(String(access_token));
      if (error || !data.user) {
        return res.status(401).json({ error: 'This reset link has expired. Request a new one.' });
      }

      const { error: updateError } = await sb.auth.admin.updateUserById(data.user.id, {
        password: String(password)
      });
      if (updateError) return res.status(400).json({ error: updateError.message });

      return res.json({ success: true });
    } catch (err: any) {
      console.error('Password reset error:', err);
      return res.status(500).json({ error: 'Could not update the password' });
    }
  });

  // ═══════════════════════════════════════════════════════════════
  //  USER DATA ROUTES (Supabase Database, backend-only)
  // ═══════════════════════════════════════════════════════════════

  // Favorites
  app.get('/api/user/favorites', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'DB not configured' });
    try {
      const { data, error } = await sb.from('user_favorites').select('car_id').eq('user_id', req.authUser!.id).order('created_at', { ascending: false });
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      return res.json({ carIds: data ? data.map((r: any) => r.car_id) : [] });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to fetch favorites' });
    }
  });

  app.post('/api/user/favorites', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'DB not configured' });
    const { carId, action } = req.body;
    if (!carId) return res.status(400).json({ error: 'carId required' });
    try {
      if (action === 'remove') {
        const { error } = await sb.from('user_favorites').delete().eq('user_id', req.authUser!.id).eq('car_id', carId);
        if (error) return res.status(500).json({ error: error.message });
      } else {
        const { error } = await sb.from('user_favorites').upsert({ user_id: req.authUser!.id, car_id: carId }, { onConflict: 'user_id,car_id' });
        if (error) return res.status(500).json({ error: error.message });
      }
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // Comparisons
  app.get('/api/user/comparisons', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'DB not configured' });
    try {
      const { data, error } = await sb.from('user_comparisons').select('car_ids').eq('user_id', req.authUser!.id).maybeSingle();
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      return res.json({ carIds: data?.car_ids || [] });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to fetch comparisons' });
    }
  });

  app.post('/api/user/comparisons', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'DB not configured' });
    const { carIds } = req.body;
    try {
      const { error } = await sb.from('user_comparisons').upsert({ user_id: req.authUser!.id, car_ids: carIds || [], updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (error) return res.status(500).json({ error: error.message });
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // Preferences
  app.get('/api/user/preferences', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'DB not configured' });
    try {
      const { data, error } = await sb.from('user_preferences').select('preferences').eq('user_id', req.authUser!.id).maybeSingle();
      if (error) {
        return res.status(500).json({ error: error.message });
      }
      return res.json({ preferences: data?.preferences || null });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to fetch preferences' });
    }
  });

  app.post('/api/user/preferences', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: 'DB not configured' });
    const { preferences } = req.body;
    try {
      const { error } = await sb.from('user_preferences').upsert({ user_id: req.authUser!.id, preferences, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (error) return res.status(500).json({ error: error.message });
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // 2. Extract preferences from natural language query
  app.post(['/api/ai/extract-requirements', '/api/ai/parse-prompt'], async (req, res) => {
    try {
      const textQuery = req.body.textQuery || req.body.prompt || req.body.query || '';
      
      const fallbackPrefs = {
        budgetMinLakh: 8,
        budgetMaxLakh: 18,
        familySize: 5,
        primaryUsage: 'City Commute',
        monthlyKm: 1200,
        preferredFuel: ['Petrol', 'Electric', 'Strong Hybrid'],
        preferredBodyTypes: ['Compact SUV', 'SUV'],
        preferredTransmission: 'Any',
        priorities: {
          safety: 5,
          mileage: 4,
          performance: 3,
          comfortSpace: 4,
          lowMaintenance: 4,
          featuresTech: 4
        }
      };

      if (!textQuery || typeof textQuery !== 'string' || !textQuery.trim()) {
        return res.json(fallbackPrefs);
      }

      const ai = getGenAI();
      if (!ai) {
        return res.json(fallbackPrefs);
      }

      const prompt = `You are DriveAI, an expert Indian automotive analyst. Extract structured user car-buying requirements from the user's freeform statement:
"${textQuery}"

Analyze their budget (in Indian Lakhs INR), family size, monthly driving distance (km), terrain/driving pattern, fuel preferences (Petrol, Diesel, Electric, Strong Hybrid, CNG), body types (SUV, Compact SUV, Sedan, Hatchback, MPV), and importance weights (1 to 5) for safety, mileage, performance, comfortSpace, lowMaintenance, featuresTech.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              budgetMinLakh: { type: Type.NUMBER, description: 'Minimum budget in Lakhs INR (e.g. 10)' },
              budgetMaxLakh: { type: Type.NUMBER, description: 'Maximum budget in Lakhs INR (e.g. 18)' },
              familySize: { type: Type.INTEGER, description: 'Number of people (e.g. 4, 5, 7)' },
              primaryUsage: { type: Type.STRING, description: 'One of: City Commute, Highway Trips, Mixed Daily, Rough Roads / Hills' },
              monthlyKm: { type: Type.NUMBER, description: 'Estimated monthly driving distance in kilometers' },
              preferredFuel: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Array containing any of: Petrol, Diesel, Electric, Strong Hybrid, CNG'
              },
              preferredBodyTypes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Array containing any of: SUV, Compact SUV, Sedan, Hatchback, MPV'
              },
              preferredTransmission: { type: Type.STRING, description: 'Any, Manual, or Automatic' },
              priorities: {
                type: Type.OBJECT,
                properties: {
                  safety: { type: Type.INTEGER, description: '1 to 5' },
                  mileage: { type: Type.INTEGER, description: '1 to 5' },
                  performance: { type: Type.INTEGER, description: '1 to 5' },
                  comfortSpace: { type: Type.INTEGER, description: '1 to 5' },
                  lowMaintenance: { type: Type.INTEGER, description: '1 to 5' },
                  featuresTech: { type: Type.INTEGER, description: '1 to 5' }
                },
                required: ['safety', 'mileage', 'performance', 'comfortSpace', 'lowMaintenance', 'featuresTech']
              }
            },
            required: ['budgetMinLakh', 'budgetMaxLakh', 'familySize', 'primaryUsage', 'monthlyKm', 'priorities']
          }
        }
      });

      if (response.text) {
        const extracted = JSON.parse(response.text);
        return res.json({ ...fallbackPrefs, ...extracted });
      }
      return res.json(fallbackPrefs);
    } catch (err: any) {
      console.error('Error extracting requirements:', err);
      // Return fallback without crashing
      return res.json({
        budgetMinLakh: 8,
        budgetMaxLakh: 18,
        familySize: 5,
        primaryUsage: 'City Commute',
        monthlyKm: 1200,
        preferredFuel: ['Petrol', 'Electric'],
        preferredBodyTypes: ['Compact SUV', 'SUV'],
        preferredTransmission: 'Any',
        priorities: {
          safety: 5,
          mileage: 4,
          performance: 3,
          comfortSpace: 4,
          lowMaintenance: 4,
          featuresTech: 4
        }
      });
    }
  });

  // 3. AI Explanation for top recommended car (supports both /api/ai/recommend-explain and /api/ai/explain-recommendation)
  app.post(['/api/ai/recommend-explain', '/api/ai/explain-recommendation'], async (req, res) => {
    try {
      const userPrefs = req.body.preferences || req.body.userPrefs || {};
      const rankedCars = req.body.rankedCars || [];
      
      const rawTopCar = req.body.topCar || rankedCars[0]?.car || rankedCars[0] || null;
      const rawRunnerUps = req.body.runnerUpCars || (rankedCars.slice(1).map((rc: any) => rc.car || rc)) || [];

      const topCarName = rawTopCar ? `${rawTopCar.brand} ${rawTopCar.model}` : 'Top Recommended Car';
      const topCarId = rawTopCar?.id || 'top-car';

      const defaultExplanation = {
        topPickId: topCarId,
        topPickReasoning: `The ${topCarName} emerged as your top match by balancing your budget of ₹${userPrefs.budgetMinLakh || 8}-${userPrefs.budgetMaxLakh || 20}L with high crash safety, efficient ownership costs, and family comfort.`,
        prosForUser: rawTopCar?.pros?.slice(0, 3) || [
          'High structural crash safety and confidence',
          'Low running and scheduled maintenance costs',
          'Spacious cabin layout and ride comfort'
        ],
        tradeOffs: rawTopCar?.cons?.slice(0, 2) || [
          'Waiting periods on high-demand top variants',
          'Premium features reserved for higher trims'
        ],
        runnerUps: rawRunnerUps.slice(0, 2).map((c: any) => ({
          carId: c.id || 'runner-up',
          reason: `Strong alternative with distinct ${c.brand || 'brand'} characteristics and practical features.`
        })),
        expertAdvice: 'Always request an extended test drive across city potholes and highway stretches with full AC load before finalizing your variant.'
      };

      if (!rawTopCar) {
        return res.json(defaultExplanation);
      }

      const ai = getGenAI();
      if (!ai) {
        return res.json(defaultExplanation);
      }

      const prompt = `You are DriveAI, a trusted automotive consultant for Indian car buyers.
Explain why the "${rawTopCar.brand} ${rawTopCar.model}" is the #1 recommended match for this user:
User Profile:
- Budget: ₹${userPrefs.budgetMinLakh || 10}L to ₹${userPrefs.budgetMaxLakh || 20}L
- Family Size: ${userPrefs.familySize || 5} members
- Monthly Driving: ${userPrefs.monthlyKm || 1200} km (${userPrefs.primaryUsage || 'City Commute'})
- Fuel Preference: ${userPrefs.preferredFuel?.join(', ') || 'Any'}
- Priorities: Safety ${userPrefs.priorities?.safety || 4}/5, Mileage ${userPrefs.priorities?.mileage || 4}/5, Comfort ${userPrefs.priorities?.comfortSpace || 4}/5, Tech ${userPrefs.priorities?.featuresTech || 4}/5.

Top Car Details:
- Brand/Model: ${rawTopCar.brand} ${rawTopCar.model} (₹${rawTopCar.priceMinLakh}L - ₹${rawTopCar.priceMaxLakh}L)
- Engine/Specs: ${rawTopCar.specs?.powerPS || 120}PS, ${rawTopCar.specs?.mileageKmPerLitreOrKWh || 18} km/l or km range
- Safety: ${rawTopCar.safety?.ratingStars || 5}-Star ${rawTopCar.safety?.testingAgency || 'BNCAP'}, ADAS: ${Boolean(rawTopCar.safety?.hasADAS)}
- Key Features: ${rawTopCar.features?.comfort?.join(', ') || 'Modern infotainment, climate control'}

Runner Up Cars:
${rawRunnerUps.map((c: any) => `- ${c.brand} ${c.model} (₹${c.priceMinLakh}-${c.priceMaxLakh}L)`).join('\n')}

Generate a comprehensive, clear, high-trust explanation. Focus on real-world Indian conditions (potholes, traffic, monsoon, highway speeds, AC load).`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topPickId: { type: Type.STRING },
              topPickReasoning: { type: Type.STRING, description: '2-3 crisp sentences detailing why this car won top recommendation' },
              prosForUser: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 specific reasons tailored to the user'
              },
              tradeOffs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 honest trade-offs to keep in mind'
              },
              runnerUps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    carId: { type: Type.STRING },
                    reason: { type: Type.STRING }
                  },
                  required: ['carId', 'reason']
                }
              },
              expertAdvice: { type: Type.STRING, description: '1 actionable dealership or test drive tip' }
            },
            required: ['topPickId', 'topPickReasoning', 'prosForUser', 'tradeOffs', 'runnerUps', 'expertAdvice']
          }
        }
      });

      if (response.text) {
        const explanation = JSON.parse(response.text);
        return res.json({
          ...defaultExplanation,
          ...explanation,
          topPickId: rawTopCar.id
        });
      }
      return res.json(defaultExplanation);
    } catch (err: any) {
      console.error('Error generating AI explanation:', err);
      // Always return 200 with fallback JSON so client never fails
      const rawTopCar = req.body.topCar || req.body.rankedCars?.[0]?.car || req.body.rankedCars?.[0];
      return res.json({
        topPickId: rawTopCar?.id || 'top-car',
        topPickReasoning: rawTopCar 
          ? `The ${rawTopCar.brand} ${rawTopCar.model} matches your driving priorities with strong performance, practical cabin space, and robust safety.`
          : 'This vehicle is uniquely suited for your budget, family space requirements, and daily commute pattern in Indian conditions.',
        prosForUser: rawTopCar?.pros?.slice(0, 3) || ['Excellent crash safety ratings', 'Optimal city & highway driving balance', 'Rich comfort and tech package'],
        tradeOffs: rawTopCar?.cons?.slice(0, 2) || ['High demand waiting periods', 'Touch controls take initial familiarization'],
        runnerUps: (req.body.runnerUpCars || req.body.rankedCars?.slice(1, 3) || []).map((c: any) => {
          const item = c.car || c;
          return {
            carId: item.id || 'alt-car',
            reason: `Strong alternative option offering distinct ${item.brand || 'segment'} appeal.`
          };
        }),
        expertAdvice: 'Book a morning test drive on your typical office route to inspect suspension comfort and air conditioning efficiency.'
      });
    }
  });

  // 4. AI Multi-Car Comparison Verdict
  app.post('/api/ai/compare-verdict', async (req, res) => {
    try {
      const { cars, userPriorities } = req.body;
      if (!cars || !Array.isArray(cars) || cars.length < 2) {
        return res.status(400).json({ error: 'At least 2 cars are required for comparison' });
      }

      const defaultVerdict = {
        verdict: `Comparing ${cars.map((c: any) => c.model).join(' vs ')} reveals clear distinctions in fuel economy, space, and driving dynamics for Indian roads.`,
        bestOverallCarId: cars[0].id,
        bestMileageCarId: cars.reduce((prev: any, curr: any) => curr.specs?.mileageKmPerLitreOrKWh > prev.specs?.mileageKmPerLitreOrKWh ? curr : prev).id,
        bestPerformanceCarId: cars.reduce((prev: any, curr: any) => curr.specs?.powerPS > prev.specs?.powerPS ? curr : prev).id,
        bestValueForMoneyCarId: cars.reduce((prev: any, curr: any) => curr.priceMinLakh < prev.priceMinLakh ? curr : prev).id,
        bestFamilyCarId: cars.reduce((prev: any, curr: any) => curr.specs?.seatingCapacity > prev.specs?.seatingCapacity ? curr : prev).id,
        keyDifferentiators: [
          { category: 'Running Costs & Powertrain', description: 'Significant difference across electric/hybrid vs pure petrol/diesel.', winnerCarId: cars[0].id },
          { category: 'Safety & ADAS', description: 'Active radar assistance and structural crash test protection levels.', winnerCarId: cars[0].id }
        ],
        finalAdvice: 'Pick based on whether your primary priority is maximum fuel economy or outright high-speed highway stability.'
      };

      const ai = getGenAI();
      if (!ai) {
        return res.json(defaultVerdict);
      }

      const prompt = `You are DriveAI, senior automotive jury member. Compare the following ${cars.length} cars available in the Indian market:
${cars.map((c: any, idx: number) => `
Car ${idx + 1}: ${c.brand} ${c.model}
- Price: ₹${c.priceMinLakh}L - ₹${c.priceMaxLakh}L
- Body: ${c.bodyType} | Fuel: ${c.fuelTypes?.join(', ')}
- Power: ${c.specs?.powerPS}PS | Torque: ${c.specs?.torqueNM}Nm | 0-100: ${c.specs?.acceleration0to100}s
- Mileage/Range: ${c.specs?.mileageKmPerLitreOrKWh} km/l or km range
- Boot: ${c.specs?.bootSpaceLitres}L | Ground Clearance: ${c.specs?.groundClearanceMm}mm | Seats: ${c.specs?.seatingCapacity}
- Safety: ${c.safety?.ratingStars}-Star ${c.safety?.testingAgency} | ADAS: ${Boolean(c.safety?.hasADAS)}
`).join('\n')}

User Focus: ${userPriorities ? JSON.stringify(userPriorities) : 'Balanced family, city and highway usage'}.

Provide a definitive comparison verdict identifying category winners and a conclusive final buying recommendation.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING, description: 'Executive summary comparing these vehicles' },
              bestOverallCarId: { type: Type.STRING },
              bestMileageCarId: { type: Type.STRING },
              bestPerformanceCarId: { type: Type.STRING },
              bestValueForMoneyCarId: { type: Type.STRING },
              bestFamilyCarId: { type: Type.STRING },
              keyDifferentiators: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    description: { type: Type.STRING },
                    winnerCarId: { type: Type.STRING }
                  },
                  required: ['category', 'description', 'winnerCarId']
                }
              },
              finalAdvice: { type: Type.STRING, description: 'Which type of buyer should choose which vehicle' }
            },
            required: ['verdict', 'bestOverallCarId', 'bestMileageCarId', 'bestPerformanceCarId', 'bestValueForMoneyCarId', 'bestFamilyCarId', 'keyDifferentiators', 'finalAdvice']
          }
        }
      });

      if (response.text) {
        const verdictData = JSON.parse(response.text);
        return res.json({ ...defaultVerdict, ...verdictData });
      }
      return res.json(defaultVerdict);
    } catch (err: any) {
      console.error('Error generating comparison verdict:', err);
      // Fallback response with status 200
      const cars = req.body.cars || [];
      return res.json({
        verdict: `Comparing ${cars.map((c: any) => c.model).join(' vs ')} reveals clear distinctions in fuel economy, space, and driving dynamics for Indian roads.`,
        bestOverallCarId: cars[0]?.id || '',
        bestMileageCarId: cars[1]?.id || cars[0]?.id || '',
        bestPerformanceCarId: cars[0]?.id || '',
        bestValueForMoneyCarId: cars[0]?.id || '',
        bestFamilyCarId: cars[0]?.id || '',
        keyDifferentiators: [
          { category: 'Running Costs & Powertrain', description: 'Significant difference across electric/hybrid vs pure petrol/diesel.', winnerCarId: cars[0]?.id || '' },
          { category: 'Safety & ADAS', description: 'Active radar assistance and structural crash test protection levels.', winnerCarId: cars[0]?.id || '' }
        ],
        finalAdvice: 'Pick based on whether your primary priority is maximum fuel economy or outright high-speed highway stability.'
      });
    }
  });

  // 5. Conversational AI Car Assistant
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const userMessage = req.body.message || req.body.prompt || (Array.isArray(req.body.messages) ? req.body.messages[req.body.messages.length - 1]?.text || req.body.messages[req.body.messages.length - 1]?.content : 'Hello');
      const conversationHistory = req.body.conversationHistory || req.body.messages || [];
      const context = req.body.context || req.body.availableCars || null;

      const ai = getGenAI();

      if (!ai) {
        return res.json({
          reply: `I am **DriveAI**, your automotive advisor. 

Based on verified Indian market data:
• **For City Commutes**: EVs like the **Tata Nexon.ev** (running cost ₹1.1/km) or Strong Hybrids like the **Maruti Grand Vitara** (27.9 km/l) offer highest savings.
• **For Highway & Safety**: 5-Star BNCAP vehicles like **Mahindra XUV700**, **Tata Safari**, and **Skoda Slavia** offer supreme high-speed stability and ADAS Level 2 safety.
• **For 7-Seater Family**: **Toyota Innova Hycross** and **Mahindra XUV700** provide best-in-class 3rd-row usability.

Feel free to ask about any specific model, variant recommendations, or 5-year EMI calculations!`,
          suggestedActions: [
            'Compare Creta vs Grand Vitara',
            'Is Nexon EV good for Bangalore traffic?',
            'Suggest best 7-seater under ₹20 Lakhs',
            'Explain Level 2 ADAS features'
          ]
        });
      }

      const systemInstruction = `You are DriveAI, a friendly, knowledgeable, and objective Indian automotive advisor.
You know in-depth specifications, real-world mileage, safety crash test results (BNCAP/GNCAP), maintenance costs, boot space, transmission types (Manual, Torque Converter, DCT, CVT, e-CVT), and ground clearance of cars in India (Tata, Hyundai, Maruti Suzuki, Mahindra, Toyota, Honda, MG, Skoda, Volkswagen, Kia).

Context:
${context ? JSON.stringify(context).slice(0, 3000) : 'General car advice in India'}

Guidelines:
1. Provide accurate, practical advice considering Indian road conditions, monsoon waterlogging, city traffic vs highway cruising, and real-world fuel economy.
2. Structure your replies cleanly with bold highlights and bullet points when comparing specs or giving pros/cons.
3. If discussing EVs, mention realistic highway range vs ARAI claims, home charging speeds, and 5-year savings.
4. Keep the tone helpful, modern, and confident.`;

      // Build chat prompt
      const historyFormatted = conversationHistory
        .map((m: any) => `${m.role === 'user' || m.sender === 'user' ? 'User' : 'DriveAI'}: ${m.content || m.text}`)
        .join('\n');

      const fullPrompt = `${historyFormatted}\nUser: ${userMessage}\nDriveAI:`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: fullPrompt,
        config: {
          systemInstruction,
          temperature: 0.7
        }
      });

      const replyText = response.text || "I'm here to help you evaluate and choose the ideal car for your needs!";

      // Generate context-based quick suggestions
      const queryLower = (userMessage || '').toLowerCase();
      const suggestedActions: string[] = [];
      if (queryLower.includes('ev') || queryLower.includes('electric')) {
        suggestedActions.push('Calculate 5-year EV vs Petrol savings', 'Check home charger installation costs', 'Compare Nexon EV vs MG Windsor EV');
      } else if (queryLower.includes('family') || queryLower.includes('7 seater') || queryLower.includes('seat')) {
        suggestedActions.push('Compare XUV700 vs Innova Hycross', 'Check 3rd row legroom & boot space', 'Review 5-star BNCAP safety scores');
      } else {
        suggestedActions.push('Compare top segment rivals', 'Calculate monthly EMI & fuel costs', 'Review real-world mileage');
      }

      return res.json({
        reply: replyText,
        suggestedActions
      });
    } catch (err: any) {
      console.error('Error in AI chat:', err);
      return res.json({
        reply: `Here are key takeaways for Indian car buyers:
• **Fuel Efficiency**: Strong Hybrids (Grand Vitara, Hyryder) achieve 22–27 km/l in heavy city stop-and-go traffic.
• **Safety First**: Look for 6 airbags standard, Electronic Stability Program (ESP), and 5-Star BNCAP ratings.
• **Total Cost of Ownership**: Factor in resale value, periodic service costs (annual ₹6,000–₹12,000), and insurance premiums.

Would you like to compare specific variants or calculate monthly loan EMIs?`,
        suggestedActions: [
          'Compare Creta vs Grand Vitara',
          'Calculate 5-year EV savings',
          'Show safest cars under ₹15 Lakhs'
        ]
      });
    }
  });

  // ═══════════════════════════════════════════════════════════════
  //  PAYMENTS (Razorpay, backend-only)
  // ═══════════════════════════════════════════════════════════════

  const RAZORPAY_KEY_ID = (process.env.RAZORPAY_KEY_ID || '').trim();
  const RAZORPAY_KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const paymentsReady = () => Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);

  // Prices live here too, so the browser cannot ask for a cheaper order.
  const PLAN_PRICES: Record<string, { name: string; amountInr: number }> = {
    pro: { name: 'Pro', amountInr: 1 }
  };

  // Public settings for the checkout page. The secret never leaves the server.
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    res.json({
      configured: paymentsReady(),
      keyId: paymentsReady() ? RAZORPAY_KEY_ID : null,
      currency: 'INR',
      plans: PLAN_PRICES
    });
  });

  // Creates a Razorpay order for the signed-in user.
  app.post('/api/payments/create-order', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    if (!paymentsReady()) {
      return res.status(503).json({ error: 'Payments are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local' });
    }

    const plan = PLAN_PRICES[String(req.body?.planId || '')];
    if (!plan) return res.status(400).json({ error: 'Unknown plan' });

    const amount = plan.amountInr * 100; // Razorpay takes paise
    try {
      const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
      const rzp = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
        body: JSON.stringify({
          amount,
          currency: 'INR',
          receipt: `cs_${Date.now()}`,
          notes: { planId: String(req.body?.planId), userId: req.authUser!.id }
        })
      });

      const data: any = await rzp.json().catch(() => ({}));
      if (!rzp.ok || !data?.id) {
        console.error('Razorpay order failed:', data);
        return res.status(502).json({ error: data?.error?.description || 'Razorpay did not create the order' });
      }

      return res.json({
        orderId: data.id,
        amount: data.amount ?? amount,
        currency: data.currency || 'INR',
        keyId: RAZORPAY_KEY_ID
      });
    } catch (err: any) {
      console.error('Razorpay order error:', err);
      return res.status(502).json({ error: 'Could not reach Razorpay. Please try again.' });
    }
  });

  // Checks the payment signature Razorpay sends back after a successful payment.
  app.post('/api/payments/verify', requireAuth as any, async (req: AuthenticatedRequest, res: Response) => {
    if (!paymentsReady()) return res.status(503).json({ error: 'Payments are not configured' });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Payment details are incomplete' });
    }

    const expected = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!valid) return res.status(400).json({ error: 'Payment signature check failed' });

    // Best effort: keep a record of the paid month for the account.
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from('subscriptions').upsert(
        {
          user_id: req.authUser!.id,
          plan_id: 'pro',
          status: 'active',
          razorpay_order_id,
          razorpay_payment_id,
          amount_inr: PLAN_PRICES.pro.amountInr,
          started_at: new Date().toISOString()
        },
        { onConflict: 'razorpay_payment_id' }
      );
      if (error) console.warn('Subscription record skipped:', error.message);
    }

    return res.json({ verified: true, planId: 'pro' });
  });

  if (!process.env.VERCEL) {
    // ═══════════════════════════════════════════════════════════════
    //  LANDING PAGE: serve public/landing.html at "/"
    // ═══════════════════════════════════════════════════════════════
    const publicDir = path.join(process.cwd(), 'public');

    app.get('/', (_req, res) => {
      res.sendFile(path.join(publicDir, 'landing.html'));
    });

    // Vite middleware setup (React SPA loads at /app and all other paths)
    if (process.env.NODE_ENV !== 'production') {
      // vite is a build tool. Load it here so the serverless bundle never needs it.
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa'
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  return app;
}

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const app = await createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DriveAI server running at http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}
