import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin, lastLoginMethod, magicLink, oneTap, twoFactor, username } from 'better-auth/plugins';
import { passkey } from '@better-auth/passkey';
import { nextCookies } from 'better-auth/next-js';
import { db } from '../db';
import { schema } from '../db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    admin(),
    nextCookies(),
    oneTap(),
    twoFactor(),
    username(),
    magicLink({
      sendMagicLink: () => {},
      expiresIn: 60 * 15,
    }),
    passkey(),
    lastLoginMethod(),
  ],

  trustedOrigins: process.env.TRUSTED_ORIGINS ? process.env.TRUSTED_ORIGINS.split(',') : [],
});
