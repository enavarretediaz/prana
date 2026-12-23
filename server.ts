import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Stripe from 'stripe';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, 'dist');
const port = Number(process.env.PORT) || 3000;

interface FirebaseAppletConfig {
  projectId?: string;
}

function loadProjectId(): string | undefined {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      return parsed.projectId;
    }
  } catch {
    // Ignore missing config at startup
  }
  return undefined;
}

const projectId = loadProjectId();
const adminApp = projectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId })
  : null;

const stripeSecretKey = process.env.STRIPE_SECRET_KEY?.trim() || '';
const isStripeKeyFormatValid = /^(sk|rk)_(test|live)_[a-zA-Z0-9]{16,}$/.test(
  stripeSecretKey
);
const stripeClient = isStripeKeyFormatValid ? new Stripe(stripeSecretKey) : null;

interface AuthenticatedRequest extends Request {
  uid?: string;
  userEmail?: string;
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!adminApp) {
    res.status(503).json({ error: 'Autenticación de servidor no disponible.' });
    return;
  }
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) {
    res.status(401).json({ error: 'Inicia sesión para realizar pagos.' });
    return;
  }
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(match[1]);
    if (!decoded.uid) {
      res.status(401).json({ error: 'Sesión inválida.' });
      return;
    }
    req.uid = decoded.uid;
    req.userEmail = typeof decoded.email === 'string' ? decoded.email : undefined;
    next();
  } catch {
    res.status(401).json({ error: 'Tu sesión expiró. Vuelve a iniciar sesión.' });
  }
}

function resolveBaseOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${port}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  app.use('/api/payments', express.json({ limit: '32kb' }));

  app.get('/api/payments/config', (_req: Request, res: Response) => {
    res.json({
      stripeConfigured: Boolean(stripeClient),
      sellerFeeEur: 29,
      currency: 'eur',
    });
  });

  app.post(
    '/api/payments/create-checkout',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const uid = req.uid;
      if (!uid) {
        res.status(401).json({ error: 'Sesión no válida.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const kind = body.kind === 'seller_subscription' ? 'seller_subscription' : 'ticket';
      const title =
        typeof body.title === 'string' ? body.title.trim().slice(0, 120) : 'Entrada en Vínculo';
      const targetId =
        typeof body.targetId === 'string' ? body.targetId.trim().slice(0, 128) : 'vendedor_29';
      const quantity =
        kind === 'seller_subscription'
          ? 1
          : Math.min(20, Math.max(1, Math.round(Number(body.quantity) || 1)));
      const unitPriceEur =
        kind === 'seller_subscription'
          ? 29
          : Math.min(15000, Math.max(0, Math.round(Number(body.unitPriceEur) || 0)));

      const paymentChannel =
        body.paymentChannel === 'stripe' ? 'stripe' : 'card';

      if (!stripeClient || paymentChannel === 'card') {
        const previewSessionId = `prev_${kind}_${Date.now().toString(36)}`;
        res.json({
          mode: 'preview',
          sessionId: previewSessionId,
          amountEur: unitPriceEur * quantity,
        });
        return;
      }

      if (kind === 'ticket' && unitPriceEur <= 0) {
        res.status(400).json({ error: 'Importe no válido para pasarela Stripe.' });
        return;
      }

      try {
        const baseOrigin = resolveBaseOrigin(req);
        const session = await stripeClient.checkout.sessions.create({
          mode: kind === 'seller_subscription' ? 'subscription' : 'payment',
          customer_email: req.userEmail,
          line_items: [
            kind === 'seller_subscription'
              ? {
                  price_data: {
                    currency: 'eur',
                    product_data: {
                      name: 'Plan Vendedor Vínculo',
                      description:
                        'Suscripción mensual para publicar convocatorias, eventos y gestionar tickets.',
                    },
                    unit_amount: 2900,
                    recurring: { interval: 'month' },
                  },
                  quantity: 1,
                }
              : {
                  price_data: {
                    currency: 'eur',
                    product_data: {
                      name: title,
                      description: 'Entrada / reserva de plaza en Vínculo',
                    },
                    unit_amount: unitPriceEur * 100,
                  },
                  quantity,
                },
          ],
          metadata: {
            uid,
            kind,
            targetId,
            quantity: String(quantity),
            unitPriceEur: String(unitPriceEur),
          },
          success_url: `${baseOrigin}/?stripe_status=success&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${baseOrigin}/?stripe_status=cancelled`,
        });

        res.json({
          mode: 'stripe',
          sessionId: session.id,
          url: session.url,
          amountEur: unitPriceEur * quantity,
        });
      } catch (err) {
        const isAuthError =
          typeof err === 'object' &&
          err !== null &&
          'type' in err &&
          (err as { type?: string }).type === 'StripeAuthenticationError';
        if (isAuthError) {
          console.warn('Stripe key rejected by Stripe API; falling back cleanly.');
          res.status(400).json({
            error:
              'La clave STRIPE_SECRET_KEY configurada no es válida. Selecciona tu tarjeta guardada o actualiza la clave en Secrets.',
          });
          return;
        }
        console.error('Stripe checkout creation error:', err);
        res.status(502).json({
          error: 'No se pudo iniciar la sesión de pago con Stripe. Inténtalo de nuevo.',
        });
      }
    }
  );

  app.get(
    '/api/payments/verify-session',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const sessionId =
        typeof req.query.session_id === 'string' ? req.query.session_id.trim().slice(0, 160) : '';
      if (!sessionId) {
        res.status(400).json({ error: 'Falta el identificador de sesión.' });
        return;
      }

      if (!stripeClient || !sessionId.startsWith('cs_')) {
        res.json({ verified: false, reason: 'stripe_unavailable' });
        return;
      }

      try {
        const session = await stripeClient.checkout.sessions.retrieve(sessionId);
        if (session.metadata?.uid !== req.uid) {
          res.status(403).json({ error: 'La sesión de pago no pertenece a este usuario.' });
          return;
        }
        const verified =
          session.payment_status === 'paid' || session.status === 'complete';
        res.json({
          verified,
          paymentStatus: session.payment_status,
          kind: session.metadata?.kind || 'ticket',
          targetId: session.metadata?.targetId || '',
          quantity: Number(session.metadata?.quantity || 1),
        });
      } catch (err) {
        console.error('Stripe verify-session error:', err);
        res.status(502).json({ error: 'No se pudo verificar el estado de la sesión de pago.' });
      }
    }
  );

  const hasBuiltDist = fs.existsSync(path.join(distDir, 'index.html'));

  if (hasBuiltDist) {
    app.use(
      express.static(distDir, {
        index: ['index.html'],
        redirect: false,
        setHeaders(res: Response, filePath: string) {
          const normalized = filePath.replace(/\\/g, '/');
          if (
            normalized.includes('/dist/assets/') &&
            (normalized.endsWith('.js') || normalized.endsWith('.css'))
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (
            normalized.endsWith('.png') ||
            normalized.endsWith('.jpg') ||
            normalized.endsWith('.jpeg') ||
            normalized.endsWith('.ico') ||
            normalized.endsWith('.webp') ||
            normalized.endsWith('.svg') ||
            normalized.endsWith('.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          } else if (normalized.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    // Handle clean URLs without trailing slash matching pre-rendered folders
    app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }

      const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
      const candidateHtml = cleanPath
        ? path.join(distDir, cleanPath, 'index.html')
        : path.join(distDir, 'index.html');

      if (candidateHtml.startsWith(distDir) && fs.existsSync(candidateHtml)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(candidateHtml);
        return;
      }

      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(
      `Vínculo server listening on http://0.0.0.0:${port} (${
        hasBuiltDist ? 'bundled-dist' : 'vite-dev'
      })`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
