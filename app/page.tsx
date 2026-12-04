import { CampsiteList } from './CampsiteList';

export default function Home() {
  return (
    <>
      <header className="bg-forest px-5 pt-8 pb-6 text-white">
        <p className="text-sm opacity-80">Limdoi Camping</p>
        <h1 className="text-2xl font-bold">เลือกลานกางเต็นท์</h1>
      </header>
      <CampsiteList />
    </>
  );
}
