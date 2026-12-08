import { ArrowUpRight } from 'lucide-react';
import { GITHUB_REPO_URL } from '../data/projectData';

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090E1A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <a
          href="#overview"
          className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-100 hover:text-sky-400 transition-colors"
        >
          A4-1 NLP Lab
        </a>

        <nav
          aria-label="주요 섹션 이동"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
        >
          <a
            href="#overview"
            className="whitespace-nowrap shrink-0 hover:text-slate-100 hover:underline underline-offset-4 decoration-sky-400/70 transition-colors"
          >
            개요
          </a>
          <a
            href="#insights"
            className="whitespace-nowrap shrink-0 hover:text-slate-100 hover:underline underline-offset-4 decoration-sky-400/70 transition-colors"
          >
            아키텍처 &amp; Q&amp;A
          </a>
          <a
            href="#simulator"
            className="whitespace-nowrap shrink-0 hover:text-slate-100 hover:underline underline-offset-4 decoration-sky-400/70 transition-colors"
          >
            파이프라인 시뮬레이터
          </a>
          <a
            href="#benchmarks"
            className="whitespace-nowrap shrink-0 hover:text-slate-100 hover:underline underline-offset-4 decoration-sky-400/70 transition-colors"
          >
            실측 지표
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 transition-colors"
          >
            <span>GitHub 저장소</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
