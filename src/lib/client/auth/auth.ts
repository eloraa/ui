import { oneTapClient, magicLinkClient, usernameClient, adminClient, lastLoginMethodClient } from 'better-auth/client/plugins';
import { passkeyClient } from '@better-auth/passkey/client';
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  plugins: [
    adminClient(),
    oneTapClient({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string,
      autoSelect: false,
      cancelOnTapOutside: true,
      additionalOptions: {
        itp_support: true,
        use_fedcm_for_prompt: true,
      },
      promptOptions: {
        baseDelay: 1000,
        maxAttempts: 1,
      },
    }),
    magicLinkClient(),
    usernameClient(),
    passkeyClient(),
    lastLoginMethodClient(),
  ],
});

export const { signIn, signUp, useSession } = createAuthClient();
