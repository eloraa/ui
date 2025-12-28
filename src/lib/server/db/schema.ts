import { account, accountRelations, passkey, passkeyRelations, session, sessionRelations, twoFactor, twoFactorRelations, user, userRelations, verification } from './auth-schema';

export const schema = { user, session, account, verification, twoFactor, passkey, userRelations, sessionRelations, accountRelations, twoFactorRelations, passkeyRelations };

export { user, session, account, verification, twoFactor, passkey, userRelations, sessionRelations, accountRelations, twoFactorRelations, passkeyRelations };
