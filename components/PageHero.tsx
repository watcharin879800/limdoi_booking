import { Landscape, Ridge } from './Landscape';

// แถบหัวเรื่องของหน้าย่อย มีภาพภูเขาเป็นพื้นหลัง
export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="relative overflow-hidden bg-pine pt-16 text-white">
      <Landscape className="absolute inset-0 h-full w-full opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-pine/80 via-pine/30 to-transparent" />
      <div className="container-page relative pt-10 pb-16 md:pt-16 md:pb-20">
        <h1 className="font-display text-3xl font-semibold md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-white/85 md:text-lg">{subtitle}</p>}
      </div>
      <Ridge className="absolute inset-x-0 -bottom-px h-8 w-full text-sand md:h-12" />
    </section>
  );
}
