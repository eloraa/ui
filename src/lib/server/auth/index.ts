import { auth } from './auth';


export type User = typeof auth.$Infer.Session.user;
export { auth };
