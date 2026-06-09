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

export function requireAuth(request: Request, env: { API_TOKEN?: string }): Response | null {
  if (!env.API_TOKEN) return null;
  const header = request.headers.get('Authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || token !== env.API_TOKEN) {
    return error('Unauthorized', 401);
  }
  return null;
}

export function parsePath(url: URL): string[] {
  return url.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
}
