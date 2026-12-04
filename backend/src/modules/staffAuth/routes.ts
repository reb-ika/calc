import type { ApiError } from '@safe-path/shared';
import { API_ROUTES, ApiErrorSchema } from '@safe-path/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { DbClient } from '../../db/client.js';
import type { AppEnv } from '../../env.js';
import {
  clearStaffSessionCookie,
  createCsrfGuard,
  createStaffGuard,
  setStaffSessionCookie,
} from '../../plugins/auth.js';
import {
  AuthLoginRequestSchema,
  AuthLoginResponseSchema,
  AuthLogoutResponseSchema,
  AuthMeResponseSchema,
  AuthMfaRequestSchema,
  AuthMfaResponseSchema,
} from './schema.js';
import { AccountLockedError, loginStaff, logoutStaff, verifyStaffMfa } from './service.js';

export interface StaffAuthRouteOptions {
  rateLimitMax?: number;
  now?: () => Date;
}

export async function registerStaffAuthRoutes(
  app: FastifyInstance,
  db: DbClient,
  env: AppEnv,
  options: StaffAuthRouteOptions = {},
): Promise<void> {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();
  const rateMax = options.rateLimitMax ?? 10;
  const getNow = options.now ?? (() => new Date());

  const csrfGuard = createCsrfGuard(env);
  const preMfaGuard = createStaffGuard(db, env, {
    requireMfa: false,
    requireCsrf: true,
    now: getNow,
  });
  const mfaLogoutGuard = createStaffGuard(db, env, {
    requireMfa: false,
    requireCsrf: true,
    now: getNow,
  });
  const meGuard = createStaffGuard(db, env, {
    requireMfa: false,
    requireCsrf: false,
    now: getNow,
  });

  typedApp.post(
    API_ROUTES.AUTH_LOGIN,
    {
      preHandler: csrfGuard,
      config: {
        rateLimit: {
          max: rateMax,
          timeWindow: '1 minute',
        },
      },
      schema: {
        body: AuthLoginRequestSchema,
        response: {
          200: AuthLoginResponseSchema,
          401: ApiErrorSchema,
          423: ApiErrorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const result = await loginStaff(db, request.body.email, request.body.password, getNow());
        if (!result) {
          const authErr: ApiError = {
            error: {
              code: 'UNAUTHORIZED',
              message: 'Invalid credentials',
            },
          };
          return reply.status(401).send(authErr);
        }

        setStaffSessionCookie(reply, env, result.sessionToken, result.expiresAt);
        return reply.status(200).send({
          mfaRequired: true,
          staff: result.staff,
        });
      } catch (error) {
        if (error instanceof AccountLockedError) {
          const lockErr: ApiError = {
            error: {
              code: 'ACCOUNT_LOCKED',
              message: 'Account temporarily locked',
            },
          };
          return reply.status(423).send(lockErr);
        }
        throw error;
      }
    },
  );

  typedApp.post(
    API_ROUTES.AUTH_MFA,
    {
      preHandler: preMfaGuard,
      config: {
        rateLimit: {
          max: rateMax,
          timeWindow: '1 minute',
        },
      },
      schema: {
        body: AuthMfaRequestSchema,
        response: {
          200: AuthMfaResponseSchema,
          401: ApiErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const staff = request.staff;
      if (!staff) {
        return reply.status(401).send({
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      const verified = await verifyStaffMfa(
        db,
        staff.id,
        staff.sessionTokenHash,
        request.body.code,
        env.APP_ENCRYPTION_KEY,
        getNow(),
      );

      if (!verified) {
        return reply.status(401).send({
          error: { code: 'UNAUTHORIZED', message: 'Invalid verification code' },
        });
      }

      setStaffSessionCookie(reply, env, verified.sessionToken, verified.expiresAt);
      return reply.status(200).send({
        authenticated: true,
        staff: verified.staff,
      });
    },
  );

  typedApp.post(
    API_ROUTES.AUTH_LOGOUT,
    {
      preHandler: mfaLogoutGuard,
      schema: {
        response: {
          200: AuthLogoutResponseSchema,
          401: ApiErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const staff = request.staff;
      if (!staff) {
        return reply.status(401).send({
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      await logoutStaff(db, staff.id, staff.sessionTokenHash, getNow());
      clearStaffSessionCookie(reply, env);
      return reply.status(200).send({ ok: true });
    },
  );

  typedApp.get(
    API_ROUTES.AUTH_ME,
    {
      preHandler: meGuard,
      schema: {
        response: {
          200: AuthMeResponseSchema,
          401: ApiErrorSchema,
        },
      },
    },
    async (request, reply) => {
      const staff = request.staff;
      if (!staff) {
        return reply.status(401).send({
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }

      return reply.status(200).send({
        staff: {
          id: staff.id,
          serviceId: staff.serviceId,
          role: staff.role,
          email: staff.email,
          mfaVerified: staff.mfaVerified,
        },
      });
    },
  );
}
