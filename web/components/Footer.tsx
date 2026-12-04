import { SECTIONS, SITE } from "@/lib/site";
import { Logo } from "./Nav";
import StrataEdge from "./StrataEdge";

export default function Footer() {
  return (
    <footer className="grain relative bg-bed-2 pb-12 pt-20 text-straw">
      <StrataEdge fill="#0b100e" band="#1c2822" seed={41} height={90} />

      <div className="mx-auto grid w-full max-w-[1240px] gap-12 px-5 md:px-10 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 font-display text-[1.4rem] font-bold tracking-tight">
            <Logo size={36} />
            {SITE.name}
          </div>
          <p className="mt-5 max-w-[30rem] text-[1.05rem] leading-snug text-straw-2">
            Seven soil and weather readings in, one of 22 crops out. This is a demonstration
            of a machine-learning project, not agronomic advice.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-display text-[1.05rem] font-bold">On this page</h2>
          <ul className="mt-4 space-y-2.5 text-[1.05rem] text-straw-2">
            {SECTIONS.filter((s) => s.id !== "top").map((s) => (
              <li key={s.id}>
                <a className="underline-offset-4 transition-colors hover:text-wheat-2 hover:underline" href={`#${s.id}`}>
                  {s.nav}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-[1.05rem] font-bold">The project</h2>
          <ul className="mt-4 space-y-2.5 text-[1.05rem] text-straw-2">
            <li>
              <a className="underline-offset-4 transition-colors hover:text-wheat-2 hover:underline" href={SITE.repo} target="_blank" rel="noreferrer">
                Source on GitHub
              </a>
            </li>
            <li>
              <a className="underline-offset-4 transition-colors hover:text-wheat-2 hover:underline" href={SITE.dataset} target="_blank" rel="noreferrer">
                Crop Recommendation Dataset on Kaggle
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-16 w-full max-w-[1240px] border-t border-white/10 px-5 pt-6 text-[0.95rem] italic text-straw-2/80 md:px-10">
        <p>{SITE.credit} Front end built with Next.js, Motion and Tailwind CSS.</p>
      </div>
    </footer>
  );
}
