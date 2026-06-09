import {
  findUserByEmail,
  findUserById,
  createUser,
  toPublicUser,
  updateUserProfile,
  updateUserPassword,
} from '../db/users';
import {
  hashPassword,
  isValidEmail,
  resolveJwtSecret,
  signJwt,
  validatePassword,
  verifyJwt,
  verifyPassword,
} from '../lib/auth';
import type { Env } from '../types';
import { error, json, parseJson } from '../lib/http';

interface RegisterBody {
  email?: string;
  password?: string;
  name?: string;
}

interface LoginBody {
  email?: string;
  password?: string;
}

interface UpdateProfileBody {
  name?: string | null;
}

interface ChangePasswordBody {
  current_password?: string;
  new_password?: string;
}

async function authenticateRequest(
  request: Request,
  env: Env,
): Promise<{ user: Awaited<ReturnType<typeof findUserById>> } | Response> {
  const secret = resolveJwtSecret(env);
  const header = request.headers.get('Authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return error('Unauthorized', 401);

  const payload = await verifyJwt(token, secret);
  if (!payload) return error('Invalid or expired token', 401);

  const user = await findUserById(env.DB, payload.sub);
  if (!user) return error('User not found', 404);
  return { user };
}

export async function handleAuthRoutes(
  request: Request,
  env: Env,
  parts: string[],
): Promise<Response> {
  const action = parts[0];
  const secret = resolveJwtSecret(env);

  if (action === 'register' && request.method === 'POST') {
    const body = await parseJson<RegisterBody>(request);
    if (!body?.email || !body?.password) return error('请填写邮箱和密码');
    if (!isValidEmail(body.email)) return error('邮箱格式不正确');
    const passwordError = validatePassword(body.password);
    if (passwordError) return error(passwordError);

    const user = await createUser(env.DB, body.email, body.password, body.name);
    const token = await signJwt(
      { sub: user.id, email: user.email, name: user.name },
      secret,
    );
    return json({ user, token }, 201);
  }

  if (action === 'login' && request.method === 'POST') {
    const body = await parseJson<LoginBody>(request);
    if (!body?.email || !body?.password) return error('请填写邮箱和密码');

    const user = await findUserByEmail(env.DB, body.email);
    if (!user) return error('邮箱或密码错误', 401);
    const ok = await verifyPassword(body.password, user.password_hash);
    if (!ok) return error('邮箱或密码错误', 401);

    const publicUser = toPublicUser(user);
    const token = await signJwt(
      { sub: publicUser.id, email: publicUser.email, name: publicUser.name },
      secret,
    );
    return json({ user: publicUser, token });
  }

  if (action === 'me') {
    const authResult = await authenticateRequest(request, env);
    if (authResult instanceof Response) return authResult;
    const { user } = authResult;

    if (request.method === 'GET') {
      return json({ user: toPublicUser(user) });
    }

    if (request.method === 'PUT') {
      const body = await parseJson<UpdateProfileBody>(request);
      if (!body) return error('Invalid JSON body');
      const name = body.name === undefined ? user.name : body.name?.trim() || null;
      const updated = await updateUserProfile(env.DB, user.id, name);
      if (!updated) return error('更新失败', 400);
      return json({ user: updated });
    }

    return error('Method Not Allowed', 405);
  }

  if (action === 'password' && request.method === 'PUT') {
    const authResult = await authenticateRequest(request, env);
    if (authResult instanceof Response) return authResult;
    const { user } = authResult;

    const body = await parseJson<ChangePasswordBody>(request);
    if (!body?.current_password || !body?.new_password) {
      return error('请填写当前密码和新密码');
    }

    const ok = await verifyPassword(body.current_password, user.password_hash);
    if (!ok) return error('当前密码不正确', 401);

    const passwordError = validatePassword(body.new_password);
    if (passwordError) return error(passwordError);

    const passwordHash = await hashPassword(body.new_password);
    const updated = await updateUserPassword(env.DB, user.id, passwordHash);
    if (!updated) return error('密码更新失败', 400);
    return json({ success: true });
  }

  return error('Not Found', 404);
}
