import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
}

function loadFirebaseConfig(): FirebaseConfig {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw) as FirebaseConfig;
}

const firebaseConfig = loadFirebaseConfig();
const PORT = Number(process.env.PORT) || 3000;

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  booleanValue?: boolean;
  timestampValue?: string;
}

interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreValue>;
}

function decodeFirestoreFields(fields: Record<string, FirestoreValue> = {}) {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(fields)) {
    if (val.stringValue !== undefined) out[key] = val.stringValue;
    else if (val.integerValue !== undefined) out[key] = Number(val.integerValue);
    else if (val.booleanValue !== undefined) out[key] = val.booleanValue;
    else if (val.timestampValue !== undefined) out[key] = val.timestampValue;
  }
  return out;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Virat Marriage Links API',
      projectId: firebaseConfig.projectId,
      databaseId: firebaseConfig.firestoreDatabaseId,
      timestamp: new Date().toISOString(),
    });
  });

  // Bureau metadata & membership plans
  app.get('/api/bureau', (_req: Request, res: Response) => {
    res.json({
      name: 'Virat Marriage Links',
      founder: 'Polasa Ramu',
      established: 2010,
      headOffice: 'Siddipet, Telangana 502103',
      branchOffice: '12 Banjara Hills Road, Hyderabad 500034',
      phone: '+91 7569396550',
      email: 'care@viratmarriagelinks.in',
      freeRegistration: true,
      bannerImage: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_09.23.55_6a9e19ee.jpeg',
      membershipPlans: [
        {
          id: 'free',
          name: 'Free Registration',
          price: '₹0',
          duration: 'Lifetime Basic',
          highlight: true,
          features: [
            'Create verified biodata profile free of cost',
            'Browse active bride & groom profiles',
            'Receive incoming family interest requests',
            'Privacy control over phone & contact details',
          ],
        },
        {
          id: 'silver',
          name: 'Silver Family Plan',
          price: '₹2,500',
          duration: '6 Months',
          highlight: false,
          features: [
            'Send up to 30 direct family interests',
            'Priority profile verification badge',
            'Shortlist & compare up to 50 profiles',
            'WhatsApp & phone assistance from Siddipet desk',
          ],
        },
        {
          id: 'gold',
          name: 'Gold Assisted Plan',
          price: '₹5,500',
          duration: '12 Months',
          highlight: false,
          features: [
            'Personal matchmaking guidance by Polasa Ramu',
            'Unlimited interest requests & contact unlocks',
            'Horoscope & family background coordination',
            'Featured placement in regional searches',
          ],
        },
        {
          id: 'platinum',
          name: 'Platinum Priority Plan',
          price: '₹11,000',
          duration: 'Until Marriage',
          highlight: false,
          features: [
            'Dedicated relationship manager & family meetings',
            'NRI & metro executive profile curation',
            'Confidential offline introductions',
            'Support until auspicious wedding finalization',
          ],
        },
      ],
    });
  });

  // Public active profiles REST proxy via Firestore v1 REST API
  app.get('/api/profiles', async (req: Request, res: Response) => {
    try {
      const gender = typeof req.query.gender === 'string' ? req.query.gender : '';
      const religion = typeof req.query.religion === 'string' ? req.query.religion : '';
      const city = typeof req.query.city === 'string' ? req.query.city.trim().toLowerCase() : '';
      const minAge = req.query.minAge ? Number(req.query.minAge) : 18;
      const maxAge = req.query.maxAge ? Number(req.query.maxAge) : 75;

      const endpoint = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents:runQuery?key=${firebaseConfig.apiKey}`;
      const queryBody = {
        structuredQuery: {
          from: [{ collectionId: 'profiles' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'active' },
            },
          },
          limit: 50,
        },
      };

      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(queryBody),
      });

      if (!upstream.ok) {
        const text = await upstream.text();
        res.status(upstream.status).json({ error: 'Failed to query profiles', detail: text });
        return;
      }

      const rows = (await upstream.json()) as Array<{ document?: FirestoreDocument }>;
      const profiles = rows
        .filter((row) => row.document)
        .map((row) => {
          const doc = row.document as FirestoreDocument;
          const id = doc.name.split('/').pop() || '';
          const decoded: Record<string, string | number | boolean> = {
            id,
            ...decodeFirestoreFields(doc.fields),
          };
          return decoded;
        })
        .filter((p) => {
          const pGender = String(p.gender || '');
          const pReligion = String(p.religion || '');
          const pCity = String(p.city || '').toLowerCase();
          const pState = String(p.state || '').toLowerCase();
          const pAge = Number(p.age || 0);
          if (gender && gender !== 'Any' && pGender !== gender) return false;
          if (religion && religion !== 'Any' && pReligion.toLowerCase() !== religion.toLowerCase()) return false;
          if (city && !pCity.includes(city) && !pState.includes(city)) return false;
          if (pAge < minAge || pAge > maxAge) return false;
          return true;
        });

      res.json({ profiles });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Internal server error' });
    }
  });

  // Public inquiry submission endpoint using Firestore v1 REST commit with REQUEST_TIME
  app.post('/api/inquiries', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const name = String(body.name || '').trim().slice(0, 80);
      const phone = String(body.phone || '').trim().slice(0, 20);
      const email = String(body.email || '').trim().slice(0, 120);
      const city = String(body.city || '').trim().slice(0, 60);
      const plan = String(body.plan || 'General Inquiry').trim();
      const message = String(body.message || '').trim().slice(0, 800);

      const allowedPlans = [
        'General Inquiry',
        'Free Registration',
        'Silver Family Plan',
        'Gold Assisted Plan',
        'Platinum Priority Plan',
      ];

      if (name.length < 2 || phone.length < 7 || message.length < 2 || !allowedPlans.includes(plan)) {
        res.status(400).json({ error: 'Please provide a valid name, phone number, plan, and message.' });
        return;
      }

      const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const docPath = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/inquiries/${inquiryId}`;
      const commitEndpoint = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents:commit?key=${firebaseConfig.apiKey}`;

      const commitPayload = {
        writes: [
          {
            update: {
              name: docPath,
              fields: {
                name: { stringValue: name },
                phone: { stringValue: phone },
                email: { stringValue: email },
                city: { stringValue: city },
                plan: { stringValue: plan },
                message: { stringValue: message },
                status: { stringValue: 'new' },
              },
            },
            currentDocument: { exists: false },
          },
          {
            transform: {
              document: docPath,
              fieldTransforms: [
                { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
              ],
            },
          },
        ],
      };

      const upstream = await fetch(commitEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commitPayload),
      });

      if (!upstream.ok) {
        const detail = await upstream.text();
        res.status(upstream.status).json({ error: 'Could not store inquiry', detail });
        return;
      }

      res.status(201).json({ id: inquiryId, status: 'new' });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Internal server error' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Virat Marriage Links server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
