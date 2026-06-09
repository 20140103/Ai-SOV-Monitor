const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

export function error(message: string, status = 400): Response {
  return json({ error: message }, status);
}

export function noContent(status = 204): Response {
  return new Response(null, { status, headers: CORS_HEADERS });
}

export function corsPreflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function parseJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export interface AuthUser {
  userId: string;
  email: string;
  name: string | null;
}

export type AuthResult =
  | { kind: 'user'; user: AuthUser }
  | { kind: 'service' }
  | { kind: 'anonymous' };

export function parsePath(url: URL): string[] {
  return url.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('Authorization');
  return header?.startsWith('Bearer ') ? header.slice(7) : null;
}

/** Legacy static API token (service / admin access). */
export function checkServiceToken(request: Request, env: { API_TOKEN?: string }): boolean {
  if (!env.API_TOKEN) return false;
  const token = extractBearerToken(request);
  return Boolean(token && token === env.API_TOKEN);
}

export async function resolveAuth(
  request: Request,
  env: { API_TOKEN?: string; JWT_SECRET?: string },
  verifyJwtFn: (token: string) => Promise<{ sub: string; email: string; name: string | null } | null>,
): Promise<AuthResult> {
  const token = extractBearerToken(request);
  if (token) {
    const payload = await verifyJwtFn(token);
    if (payload) {
      return {
        kind: 'user',
        user: { userId: payload.sub, email: payload.email, name: payload.name },
      };
    }
    if (checkServiceToken(request, env)) {
      return { kind: 'service' };
    }
  }
  return { kind: 'anonymous' };
}

export function requireAuthForApi(auth: AuthResult, env: { JWT_SECRET?: string; API_TOKEN?: string }): Response | null {
  const jwtConfigured = Boolean(env.JWT_SECRET?.trim());
  const apiTokenConfigured = Boolean(env.API_TOKEN);

  if (jwtConfigured || apiTokenConfigured) {
    if (auth.kind === 'user' || auth.kind === 'service') return null;
    return error('Unauthorized', 401);
  }
  return null;
}

export function getUserIdScope(auth: AuthResult): string | null {
  if (auth.kind === 'user') return auth.user.userId;
  return null;
}

/** @deprecated Use resolveAuth + requireAuthForApi */
export function requireAuth(request: Request, env: { API_TOKEN?: string }): Response | null {
  if (!env.API_TOKEN) return null;
  const token = extractBearerToken(request);
  if (!token || token !== env.API_TOKEN) {
    return error('Unauthorized', 401);
  }
  return null;
}
