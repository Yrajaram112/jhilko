import { LandingPage } from '@/components/home/LandingPage';

export const revalidate = 3600;

export default function Home() {
  return <LandingPage />;
}
