import { AtmKiosk } from '@/components/atm/AtmKiosk';

export default function Home() {
  return (
    <main className="flex-1 flex flex-col justify-center items-center py-4 sm:py-8">
      <AtmKiosk />
    </main>
  );
}
