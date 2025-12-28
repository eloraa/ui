import { Metadata } from 'next';
import { Signin } from './signin';

export const metadata: Metadata = {
  title: 'Get started | UI',
};
export default function SigninPage() {
  return (
    <main className="h-svh flex items-center justify-center">
      <Signin />
    </main>
  );
}
