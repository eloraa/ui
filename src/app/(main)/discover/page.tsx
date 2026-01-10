import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Discover Beautiful Screens from Web Apps | UI',
};

export default function Discover() {
  return redirect('/discover/components');
}
