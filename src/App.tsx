import { ArrowUpRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { InsightsSection } from './components/InsightsSection';
import { PipelineSimulator } from './components/PipelineSimulator';
import { BenchmarksSection } from './components/BenchmarksSection';
import { GITHUB_REPO_URL, QNA_DOC_URL } from './data/projectData';

export default function App() {
  return (
    <div className="min-h-screen bg-[#090E1A] text-slate-100">
      <Navbar />

      <main>
        <HeroSection />
        <InsightsSection />
        <PipelineSimulator />
        <BenchmarksSection />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#070B14] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div>
            <span className="font-semibold text-slate-200">A4-1 문서 검색 및 분류 시스템</span>
            <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
            <span>Python · NumPy · Smooth TF-IDF · L2 Cosine Search · BM25 &amp; Inverted Index</span>
          </div>

          <div className="flex items-center gap-5">
            <a
              href={QNA_DOC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-sky-300 transition-colors"
            >
              <span>학습 Q&amp;A 문서</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-sky-300 transition-colors"
            >
              <span>GitHub 저장소</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
