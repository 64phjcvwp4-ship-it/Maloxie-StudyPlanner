import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GUMROAD_VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';
const GUMROAD_TIMEOUT_MS = 10_000;
const MAX_LICENSE_KEY_LENGTH = 256;

interface AllowedProduct {
  id: string;
  label: string;
  isSubscription: boolean;
  maxUses: number;
}

const ALLOWED_PRODUCTS: readonly AllowedProduct[] = [
  {
    id: '-cK9IpgtA4SAm3-j1R4m0Q==',
    label: 'Study Planner',
    isSubscription: false,
    maxUses: 3,
  },
  {
    id: 'Pf_gKi4l-4WOXY_g7O4lnQ==',
    label: 'All 5 Apps Monthly',
    isSubscription: true,
    maxUses: 18,
  },
  {
    id: 'dZWTbmLNHnCwENImfaXOdA==',
    label: 'All-Access Monthly',
    isSubscription: true,
    maxUses: 21,
  },
];

interface GumroadPurchase {
  email?: string | null;
  refunded?: boolean;
  chargebacked?: boolean;
  subscription_failed_at?: string | null;
  subscription_ended_at?: string | null;
  subscription_cancelled_at?: string | null;
}

interface GumroadVerifyResponse {
  success?: boolean;
  uses?: number;
  purchase?: GumroadPurchase;
  message?: string;
}

// Simple per-IP sliding-window rate limiter to protect the verification endpoint.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(ip);
  if (!existing || now >= existing.resetAt) {
    if (rateBuckets.size > 5_000) {
      for (const [k, v] of rateBuckets) {
        if (now >= v.resetAt) rateBuckets.delete(k);
      }
    }
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  existing.count += 1;
  return existing.count > RATE_MAX_REQUESTS;
}

async function callGumroadVerify(
  productId: string,
  licenseKey: string,
  incrementUsesCount: boolean,
): Promise<GumroadVerifyResponse> {
  const body = new URLSearchParams({
    product_id: productId,
    license_key: licenseKey,
    increment_uses_count: incrementUsesCount ? 'true' : 'false',
  });

  const response = await fetch(GUMROAD_VERIFY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: body.toString(),
    signal: AbortSignal.timeout(GUMROAD_TIMEOUT_MS),
  });

  if (response.status >= 500) {
    throw new Error(`Gumroad upstream error: HTTP ${response.status}`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) {
      return { success: false };
    }
    throw new Error('Invalid JSON response from Gumroad');
  }

  if (!data || typeof data !== 'object') {
    return { success: false };
  }

  return data as GumroadVerifyResponse;
}

async function handleVerifyLicense(req: Request, res: Response): Promise<void> {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      valid: false,
      reason: 'Too many verification attempts. Please wait a minute and try again.',
    });
    return;
  }

  const rawBody = req.body as Record<string, unknown> | undefined;
  const rawKey = rawBody?.licenseKey;
  const isActivation = rawBody?.isActivation === true;

  if (typeof rawKey !== 'string') {
    res.status(400).json({
      valid: false,
      reason: 'Please enter your license key from your Gumroad receipt email.',
    });
    return;
  }

  const licenseKey = rawKey.trim();
  if (!licenseKey) {
    res.status(400).json({
      valid: false,
      reason: 'Please enter your license key from your Gumroad receipt email.',
    });
    return;
  }

  if (licenseKey.length > MAX_LICENSE_KEY_LENGTH) {
    res.status(400).json({
      valid: false,
      reason: 'That license key looks too long. Please copy only the key from your receipt email.',
    });
    return;
  }

  let matchedProduct: AllowedProduct | null = null;
  let matchedData: GumroadVerifyResponse | null = null;

  try {
    for (const product of ALLOWED_PRODUCTS) {
      const data = await callGumroadVerify(product.id, licenseKey, false);
      if (data.success === true) {
        matchedProduct = product;
        matchedData = data;
        break;
      }
    }
  } catch {
    res.status(503).json({
      valid: false,
      reason: 'Unable to reach the license server right now. Please try again shortly.',
    });
    return;
  }

  if (!matchedProduct || !matchedData) {
    res.status(403).json({
      valid: false,
      reason:
        'That license key is not valid for Maloxie Study Planner. Please check your Gumroad receipt email and try again.',
    });
    return;
  }

  const purchase = matchedData.purchase ?? {};

  if (purchase.refunded === true) {
    res.status(403).json({
      valid: false,
      reason: 'This license key has been refunded and is no longer active.',
    });
    return;
  }

  if (purchase.chargebacked === true) {
    res.status(403).json({
      valid: false,
      reason: 'This license key is no longer active due to a chargeback.',
    });
    return;
  }

  if (matchedProduct.isSubscription) {
    if (purchase.subscription_failed_at != null) {
      res.status(403).json({
        valid: false,
        reason:
          'Your subscription payment failed. Please update your payment method on Gumroad to restore access.',
      });
      return;
    }

    if (purchase.subscription_ended_at != null) {
      const endedMs = new Date(purchase.subscription_ended_at).getTime();
      if (Number.isFinite(endedMs) && endedMs <= Date.now()) {
        res.status(403).json({
          valid: false,
          reason:
            'Your subscription has ended. Please renew on Gumroad to continue using Maloxie.',
        });
        return;
      }
    }
  }

  if (typeof matchedData.uses === 'number') {
    const limitReached = isActivation
      ? matchedData.uses >= matchedProduct.maxUses
      : matchedData.uses > matchedProduct.maxUses;
    if (limitReached) {
      res.status(403).json({
        valid: false,
        reason: 'Activation limit reached for this license key.',
      });
      return;
    }
  }

  if (isActivation) {
    try {
      const activationData = await callGumroadVerify(
        matchedProduct.id,
        licenseKey,
        true,
      );
      if (activationData.success !== true) {
        res.status(403).json({
          valid: false,
          reason: 'Could not activate this license key. Please contact maloxieforge@gmail.com.',
        });
        return;
      }
    } catch {
      res.status(503).json({
        valid: false,
        reason: 'Unable to reach the license server to activate your key. Please try again shortly.',
      });
      return;
    }
  }

  res.status(200).json({
    valid: true,
    planName: matchedProduct.label,
    isSubscription: matchedProduct.isSubscription,
    email: typeof purchase.email === 'string' ? purchase.email : null,
  });
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/verify-license', (req, res) => {
    void handleVerifyLicense(req, res);
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ valid: false, reason: 'Endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  const indexHtml = path.resolve(distDir, 'index.html');

  if (isProd) {
    if (!fs.existsSync(indexHtml)) {
      throw new Error('Production build not found in dist/index.html. Run "npm run build" first.');
    }
    app.use(express.static(distDir, { index: false }));
    app.use((req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.status(405).end();
        return;
      }
      res.sendFile(indexHtml);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maloxie server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
