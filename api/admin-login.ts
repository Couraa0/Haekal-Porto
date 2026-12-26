// Minimal ambient declaration so TypeScript/VS Code stays clean without requiring @types/node
declare const process: {
  env: Record<string, string | undefined>;
};

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

/**
 * Constant-time string comparison (avoids timing leaks without node:crypto types).
 */
function safeEqual(input: string, expected: string): boolean {
  const maxLen = Math.max(input.length, expected.length);
  let mismatch = input.length ^ expected.length;
  for (let i = 0; i < maxLen; i++) {
    const a = i < input.length ? input.charCodeAt(i) : 0;
    const b = i < expected.length ? expected.charCodeAt(i) : 0;
    mismatch |= a ^ b;
  }
  return mismatch === 0;
}

function parseBody(raw: unknown): { username?: string; password?: string } {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as { username?: string; password?: string };
    } catch {
      return {};
    }
  }
  if (typeof raw === 'object') {
    return raw as { username?: string; password?: string };
  }
  return {};
}

export default function handler(req: VercelRequestLike, res: VercelResponseLike): void {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
    return;
  }

  const expectedUsername = (process.env.ADMIN_USERNAME || '').trim();
  const expectedPassword = process.env.ADMIN_PASSWORD || '';

  if (!expectedUsername || !expectedPassword) {
    res.status(503).json({
      ok: false,
      error:
        'ADMIN_USERNAME atau ADMIN_PASSWORD belum dikonfigurasi di server Environment Variables.',
    });
    return;
  }

  const body = parseBody(req.body);
  const inputUsername = typeof body.username === 'string' ? body.username.trim() : '';
  const inputPassword = typeof body.password === 'string' ? body.password : '';

  if (!inputUsername || !inputPassword) {
    res.status(400).json({ ok: false, error: 'Username dan password wajib diisi.' });
    return;
  }

  const userMatch = safeEqual(inputUsername, expectedUsername);
  const passMatch = safeEqual(inputPassword, expectedPassword);

  if (userMatch && passMatch) {
    res.status(200).json({
      ok: true,
      user: {
        username: expectedUsername,
        loggedInAt: new Date().toISOString(),
      },
    });
    return;
  }

  res.status(401).json({
    ok: false,
    error: 'Username atau password salah. Periksa kembali kredensial admin Anda.',
  });
}
