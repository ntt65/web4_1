import { useMemo, useState } from 'react';
import { RotateCcw, Search, AlertTriangle } from 'lucide-react';
import {
  DEFAULT_ENGLISH_DOCS,
  DEFAULT_ENGLISH_QUERY,
  DEFAULT_KOREAN_DOCS,
  DEFAULT_KOREAN_QUERY,
  LanguageMode,
  KoreanPipelineStrategy,
  runPipelineSimulation,
} from '../utils/nlpEngine';

export function PipelineSimulator() {
  const [mode, setMode] = useState<LanguageMode>('en');
  const [koreanStrategy, setKoreanStrategy] = useState<KoreanPipelineStrategy>('morpheme');

  const [enDocs, setEnDocs] = useState<string[]>([...DEFAULT_ENGLISH_DOCS]);
  const [enQuery, setEnQuery] = useState<string>(DEFAULT_ENGLISH_QUERY);

  const [koDocs, setKoDocs] = useState<string[]>([...DEFAULT_KOREAN_DOCS]);
  const [koQuery, setKoQuery] = useState<string>(DEFAULT_KOREAN_QUERY);

  const [onlyQueryTermsStep2, setOnlyQueryTermsStep2] = useState<boolean>(false);
  const [onlyQueryColsStep3, setOnlyQueryColsStep3] = useState<boolean>(false);

  const activeDocs = mode === 'en' ? enDocs : koDocs;
  const activeQuery = mode === 'en' ? enQuery : koQuery;

  const handleDocChange = (index: number, value: string) => {
    if (mode === 'en') {
      setEnDocs((prev) => prev.map((d, i) => (i === index ? value : d)));
    } else {
      setKoDocs((prev) => prev.map((d, i) => (i === index ? value : d)));
    }
  };

  const handleQueryChange = (value: string) => {
    if (mode === 'en') {
      setEnQuery(value);
    } else {
      setKoQuery(value);
    }
  };

  const handleReset = () => {
    if (mode === 'en') {
      setEnDocs([...DEFAULT_ENGLISH_DOCS]);
      setEnQuery(DEFAULT_ENGLISH_QUERY);
    } else {
      setKoDocs([...DEFAULT_KOREAN_DOCS]);
      setKoQuery(DEFAULT_KOREAN_QUERY);
      setKoreanStrategy('morpheme');
    }
  };

  const sim = useMemo(
    () => runPipelineSimulation(activeDocs, activeQuery, mode, koreanStrategy),
    [activeDocs, activeQuery, mode, koreanStrategy]
  );

  // In Korean mode, also compute the alternate strategy so Step 5 shows live impact comparison
  const koAltSim = useMemo(() => {
    if (mode !== 'ko') return null;
    const alt: KoreanPipelineStrategy = koreanStrategy === 'morpheme' ? 'whitespace' : 'morpheme';
    return runPipelineSimulation(activeDocs, activeQuery, 'ko', alt);
  }, [activeDocs, activeQuery, mode, koreanStrategy]);

  const anyNegationLoss =
    mode === 'en' &&
    Boolean(
      sim.englishQueryTrace?.hasNegationLoss ||
        sim.englishDocTraces?.some((t) => t.hasNegationLoss)
    );

  const visibleTermStats = useMemo(() => {
    if (!onlyQueryTermsStep2) return sim.termStats;
    const filtered = sim.termStats.filter((t) => t.inQuery);
    return filtered.length > 0 ? filtered : sim.termStats;
  }, [sim.termStats, onlyQueryTermsStep2]);

  const visibleDtmCols = useMemo(() => {
    if (!onlyQueryColsStep3) return sim.termStats;
    const filtered = sim.termStats.filter((t) => t.inQuery);
    return filtered.length > 0 ? filtered : sim.termStats;
  }, [sim.termStats, onlyQueryColsStep3]);

  const maxRawTfidf = useMemo(() => {
    let max = 0.0001;
    for (const doc of sim.documents) {
      for (const v of doc.rawTfidf) {
        if (v > max) max = v;
      }
    }
    for (const v of sim.queryRawTfidf) {
      if (v > max) max = v;
    }
    return max;
  }, [sim.documents, sim.queryRawTfidf]);

  return (
    <section id="simulator" className="border-b border-slate-800/80 py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-emerald-400">
              인터랙티브 5단계 실시간 연산 시뮬레이터
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              토큰화부터 코사인 유사도 랭킹까지 직접 실험하기
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-400">
              문서 5건과 검색어를 자유롭게 수정하면 Smooth TF-IDF, L2 단위 벡터 정규화, 내적 코사인
              유사도가 브라우저에서 즉시 재계산됩니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400 transition-colors md:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Default (초기화)</span>
          </button>
        </div>

        {/* Control Deck: Language Switch + Inputs */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-[#111827] p-6">
          {/* Language Mode Segmented Toggle */}
          <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-slate-400">언어 전처리 모드</span>
              <div
                role="radiogroup"
                aria-label="언어 모드 전환"
                className="inline-flex rounded-lg bg-[#090E1A] p-1 border border-slate-800"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'en'}
                  onClick={() => setMode('en')}
                  className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'en'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  영어 모드 (Regex + Stopwords)
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'ko'}
                  onClick={() => setMode('ko')}
                  className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'ko'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  한국어 모드 (공백 vs 형태소 비교)
                </button>
              </div>
            </div>

            {mode === 'ko' ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs text-slate-400">Step 2–5 연산 기준:</span>
                <div className="inline-flex rounded-lg bg-[#090E1A] p-1 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setKoreanStrategy('morpheme')}
                    className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      koreanStrategy === 'morpheme'
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    형태소 어근 추출
                  </button>
                  <button
                    type="button"
                    onClick={() => setKoreanStrategy('whitespace')}
                    className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      koreanStrategy === 'whitespace'
                        ? 'bg-amber-500/20 text-amber-300 ring-1 ring-inset ring-amber-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    단순 공백 분리
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 font-mono">
                regex: (?u)\b\w\w+\b · stopwords: a4-1-en-v1 (123개)
              </div>
            )}
          </div>

          {/* Search Query Input */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="sim-query-input" className="text-xs font-semibold text-sky-300">
                검색어 (Query)
              </label>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500">빠른 실험:</span>
                {mode === 'en' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setEnQuery(DEFAULT_ENGLISH_QUERY)}
                      className="text-slate-400 hover:text-sky-300 underline underline-offset-4 transition-colors"
                    >
                      기본 질의
                    </button>
                    <span aria-hidden="true" className="text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setEnQuery('not good baseball pitcher')}
                      className="text-slate-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
                    >
                      부정어 손실
                    </button>
                    <span aria-hidden="true" className="text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setEnQuery('zzzzunseenterm')}
                      className="text-slate-400 hover:text-rose-300 underline underline-offset-4 transition-colors"
                    >
                      OOV 영벡터
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setKoQuery(DEFAULT_KOREAN_QUERY)}
                      className="text-slate-400 hover:text-emerald-300 underline underline-offset-4 transition-colors"
                    >
                      학교·궤도 기본 질의
                    </button>
                    <span aria-hidden="true" className="text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setKoQuery('그래픽스 3D 렌더링')}
                      className="text-slate-400 hover:text-sky-300 underline underline-offset-4 transition-colors"
                    >
                      그래픽스 질의
                    </button>
                    <span aria-hidden="true" className="text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setKoQuery('미등록단어테스트')}
                      className="text-slate-400 hover:text-rose-300 underline underline-offset-4 transition-colors"
                    >
                      OOV 영벡터
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="relative mt-2">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="sim-query-input"
                type="text"
                value={activeQuery}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder={
                  mode === 'en'
                    ? '검색어를 입력하세요 (예: space satellite 3d_x)'
                    : '한국어 검색어를 입력하세요 (예: 학교 궤도 위성 발사)'
                }
                className="w-full rounded-lg border border-slate-700 bg-[#090E1A] py-2.5 pl-10 pr-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          {/* 5 Editable Sample Documents */}
          <div className="mt-5">
            <div className="text-xs font-semibold text-slate-300">
              학습 문서 코퍼스 (Train Corpus · N = 5)
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
              {activeDocs.map((doc, idx) => (
                <div
                  key={`${mode}-doc-${idx}`}
                  className={`flex items-center gap-3 rounded-lg border border-slate-800 bg-[#090E1A] px-3 py-2 focus-within:border-sky-500/70 ${
                    idx === 4 ? 'lg:col-span-2' : ''
                  }`}
                >
                  <label
                    htmlFor={`sim-doc-${idx}`}
                    className="font-mono text-xs font-semibold text-sky-400 shrink-0"
                  >
                    D{idx + 1}
                  </label>
                  <input
                    id={`sim-doc-${idx}`}
                    type="text"
                    value={doc}
                    onChange={(e) => handleDocChange(idx, e.target.value)}
                    className="w-full bg-transparent text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Jump Anchor Bar for Steps 1–5 */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4 text-xs">
            <span className="text-slate-500 mr-1">단계 바로가기:</span>
            {[
              { href: '#step-1', label: 'Step 1. 토큰화 비교' },
              { href: '#step-2', label: 'Step 2. TF · DF · Smooth IDF' },
              { href: '#step-3', label: 'Step 3. Raw TF-IDF 행렬' },
              { href: '#step-4', label: 'Step 4. L2 정규화' },
              { href: '#step-5', label: 'Step 5. 코사인 유사도 랭킹' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-md border border-slate-800 bg-[#090E1A] px-2.5 py-1 text-slate-300 hover:border-sky-500/50 hover:text-sky-300 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        {/* ================================================================= */}
        {/* STEP 1: Language-Specific Tokenization & Preprocessing Visualizer */}
        {/* ================================================================= */}
        <div id="step-1" className="mt-8 scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="flex flex-col gap-2 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono text-xs font-semibold text-sky-400">Step 01</div>
              <h3 className="mt-1 text-lg font-semibold text-slate-50">
                {mode === 'en'
                  ? '영어 토큰화 및 전처리 파이프라인 시각화 (Regex + Stopwords)'
                  : '한국어 토큰화 비교 시각화 (단순 공백 분리 vs 형태소 어근 추출)'}
              </h3>
            </div>
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              학습 어휘 사전 |V| = <span className="text-emerald-400 font-semibold">{sim.vocab.length}</span>개
            </div>
          </div>

          {mode === 'en' && sim.englishDocTraces && sim.englishQueryTrace ? (
            <div className="mt-5 space-y-5">
              {/* Explicit Legend (dual-coded with symbols + text, never hue-only) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
                    ✓ 유지
                  </span>
                  <span>2글자 이상 유효 토큰 (3d_x 포함)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-400 line-through">
                    × 1글자
                  </span>
                  <span>정규식 \b\w\w+\b 미충족 탈락 (예: a)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-rose-300/90 line-through ring-1 ring-inset ring-rose-500/25">
                    × 불용어
                  </span>
                  <span>a4-1-en-v1 기능어 제거</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-amber-300 ring-1 ring-inset ring-amber-500/40">
                    ⚠ 부정어 손실
                  </span>
                  <span>no / nor / not 제거 주의</span>
                </span>
              </div>

              {anyNegationLoss && (
                <div className="flex items-start gap-3 rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-amber-300">부정어 손실 감지 (QnA Q4/Q5): </span>
                    프로젝트 고정 불용어(<code className="font-mono">a4-1-en-v1</code>)에{' '}
                    <code className="font-mono font-semibold text-amber-200">no, nor, not</code>이
                    포함되어 있어 <code className="font-mono">"not delayed"</code> →{' '}
                    <code className="font-mono">["delayed"]</code>,{' '}
                    <code className="font-mono">"not bad"</code> →{' '}
                    <code className="font-mono">["bad"]</code>처럼 부정 의미가 반전될 수 있습니다.
                  </div>
                </div>
              )}

              {/* Per-document & Query Pipeline Trace Table */}
              <div className="space-y-3">
                {[
                  ...sim.englishDocTraces.map((trace, i) => ({
                    id: `D${i + 1}`,
                    isQuery: false,
                    trace,
                  })),
                  { id: 'Query', isQuery: true, trace: sim.englishQueryTrace },
                ].map(({ id, isQuery, trace }) => (
                  <div
                    key={id}
                    className={`rounded-lg border p-4 ${
                      isQuery
                        ? 'border-sky-500/40 bg-sky-950/20'
                        : 'border-slate-800 bg-[#090E1A]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-xs font-semibold shrink-0 ${
                            isQuery ? 'text-sky-400' : 'text-slate-300'
                          }`}
                        >
                          {id}
                        </span>
                        <span className="text-xs text-slate-400 truncate">{trace.raw || '(빈 문자열)'}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                        유지 {trace.finalTokens.length} · 1글자 탈락 {trace.droppedShortCount} · 불용어{' '}
                        {trace.removedStopwordCount}
                      </span>
                    </div>

                    {/* Stage 2 & 3: Token filter inspection chips */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {trace.items.length === 0 ? (
                        <span className="font-mono text-xs text-slate-500">추출된 토큰 없음</span>
                      ) : (
                        trace.items.map((item, idx) => {
                          if (item.status === 'kept') {
                            const hasSpecial = item.normalized.includes('_') || /\d/.test(item.normalized);
                            return (
                              <span
                                key={`${id}-tok-${idx}`}
                                title={item.reason}
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-0.5 font-mono text-xs text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
                              >
                                <span>{item.normalized}</span>
                                {hasSpecial && (
                                  <span className="text-[10px] text-sky-300">유지</span>
                                )}
                              </span>
                            );
                          }
                          if (item.status === 'dropped_short') {
                            return (
                              <span
                                key={`${id}-tok-${idx}`}
                                title={item.reason}
                                className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 px-2 py-0.5 font-mono text-xs text-slate-400 ring-1 ring-inset ring-slate-700"
                              >
                                <span className="line-through">{item.normalized}</span>
                                <span className="text-[10px] text-slate-500">1글자 탈락</span>
                              </span>
                            );
                          }
                          if (item.status === 'negation_stopword') {
                            return (
                              <span
                                key={`${id}-tok-${idx}`}
                                title={item.reason}
                                className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-xs text-amber-200 ring-1 ring-inset ring-amber-500/45"
                              >
                                <span className="line-through">{item.normalized}</span>
                                <span className="text-[10px] font-semibold text-amber-300">
                                  ⚠ 부정어 제거
                                </span>
                              </span>
                            );
                          }
                          return (
                            <span
                              key={`${id}-tok-${idx}`}
                              title={item.reason}
                              className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-0.5 font-mono text-xs text-rose-300/80 ring-1 ring-inset ring-rose-500/20"
                            >
                              <span className="line-through">{item.normalized}</span>
                              <span className="text-[10px] text-rose-400/80">불용어</span>
                            </span>
                          );
                        })
                      )}
                    </div>

                    {/* Stage 4: Final Token List */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-800/70 pt-2 text-[11px]">
                      <span className="font-mono text-slate-500 mr-1">최종 토큰열 →</span>
                      {trace.finalTokens.length === 0 ? (
                        <span className="font-mono text-rose-400">[] (빈 토큰열)</span>
                      ) : (
                        <span className="font-mono text-slate-200">
                          [{trace.finalTokens.map((t) => `"${t}"`).join(', ')}]
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Korean Mode Side-by-Side Comparison */
            sim.koreanDocComparisons &&
            sim.koreanQueryComparison &&
            sim.koreanVocabStats && (
              <div className="mt-5 space-y-5">
                {/* Vocabulary Size Reduction Comparison Panel */}
                <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-800 bg-[#090E1A] p-4 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <div className="text-xs font-semibold text-slate-200">
                      어휘 사전 크기(Vocabulary Size) 비교
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      한국어는 조사·어미가 단어 뒤에 결합하므로 단순 공백 분리 시 동일 어근이 여러
                      차원으로 흩어집니다.
                    </p>

                    <div className="mt-4 space-y-3">
                      {/* Whitespace Vocab Bar */}
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-amber-300 font-medium">
                            단순 공백/정규식 분리 (조사 미분리)
                          </span>
                          <span className="font-mono font-semibold text-amber-300 tabular-nums">
                            {sim.koreanVocabStats.whitespaceVocab.length}개 어휘
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded bg-slate-800">
                          <div className="h-full rounded bg-amber-500/80" style={{ width: '100%' }} />
                        </div>
                      </div>

                      {/* Morpheme Vocab Bar */}
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-emerald-300 font-medium">
                            형태소 어근/조사·어미 분리 시뮬레이션
                          </span>
                          <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                            {sim.koreanVocabStats.morphemeVocab.length}개 어휘 (
                            {sim.koreanVocabStats.reductionPercent >= 0 ? '−' : '+'}
                            {Math.abs(sim.koreanVocabStats.reductionPercent).toFixed(1)}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded bg-slate-800">
                          <div
                            className="h-full rounded bg-emerald-500 transition-all duration-200"
                            style={{
                              width: `${
                                sim.koreanVocabStats.whitespaceVocab.length > 0
                                  ? Math.min(
                                      100,
                                      (sim.koreanVocabStats.morphemeVocab.length /
                                        sim.koreanVocabStats.whitespaceVocab.length) *
                                        100
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Unified Root Examples */}
                  <div className="border-t border-slate-800 pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                    <div className="text-xs font-semibold text-emerald-400">
                      공통 어근으로 통합된 변형 예시
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {sim.koreanVocabStats.unifiedRootGroups.slice(0, 5).map((group) => (
                        <div
                          key={group.root}
                          className="flex flex-wrap items-center gap-1.5 font-mono text-xs"
                        >
                          <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
                            {group.root}
                          </span>
                          <span className="text-slate-500">←</span>
                          <span className="text-slate-300">{group.variants.join(', ')}</span>
                        </div>
                      ))}
                      {sim.koreanVocabStats.unifiedRootGroups.length === 0 && (
                        <p className="text-xs text-slate-500">
                          조사나 어미가 결합된 단어를 입력하면 통합 결과가 표시됩니다.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Per-Document Side-by-Side Token Comparison */}
                <div className="space-y-3">
                  {[
                    ...sim.koreanDocComparisons.map((comp, i) => ({
                      id: `D${i + 1}`,
                      raw: activeDocs[i],
                      isQuery: false,
                      comp,
                    })),
                    {
                      id: 'Query',
                      raw: activeQuery,
                      isQuery: true,
                      comp: sim.koreanQueryComparison,
                    },
                  ].map(({ id, raw, isQuery, comp }) => (
                    <div
                      key={id}
                      className={`rounded-lg border p-4 ${
                        isQuery
                          ? 'border-sky-500/40 bg-sky-950/20'
                          : 'border-slate-800 bg-[#090E1A]'
                      }`}
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`font-mono text-xs font-semibold shrink-0 ${
                            isQuery ? 'text-sky-400' : 'text-slate-300'
                          }`}
                        >
                          {id}
                        </span>
                        <span className="text-xs text-slate-400">{raw || '(빈 문자열)'}</span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {/* Left: Whitespace split */}
                        <div className="rounded-md border border-slate-800/90 bg-[#111827] p-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-amber-300">
                              단순 공백/정규식 분리
                            </span>
                            <span className="font-mono text-slate-500 tabular-nums">
                              {comp.whitespaceTokens.length}토큰
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {comp.whitespaceTokens.map((tok, i) => (
                              <span
                                key={`${id}-ws-${i}`}
                                className="rounded bg-amber-500/10 px-2 py-0.5 font-mono text-xs text-amber-200 ring-1 ring-inset ring-amber-500/25"
                              >
                                {tok}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Right: Morpheme stem extraction */}
                        <div className="rounded-md border border-slate-800/90 bg-[#111827] p-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-emerald-300">
                              형태소 어근 추출 (조사·어미 분리)
                            </span>
                            <span className="font-mono text-slate-500 tabular-nums">
                              {comp.morphemeTokens.length}토큰
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {comp.morphemeItems.map((item, i) =>
                              item.status === 'dropped_stopword' ? (
                                <span
                                  key={`${id}-mp-${i}`}
                                  className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-500 line-through"
                                >
                                  {item.surface}
                                </span>
                              ) : (
                                <span
                                  key={`${id}-mp-${i}`}
                                  className="inline-flex items-center gap-1 rounded bg-emerald-500/12 px-2 py-0.5 font-mono text-xs text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
                                >
                                  <span>{item.stem}</span>
                                  {item.strippedSuffix && (
                                    <span className="text-[10px] text-slate-400 line-through">
                                      -{item.strippedSuffix}
                                    </span>
                                  )}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {/* Vocabulary Dictionary Summary */}
          <div className="mt-5 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-200">
                확정 학습 어휘 사전 (Train Vocabulary · 열 인덱스 순 정렬)
              </span>
              <span className="font-mono text-slate-400 tabular-nums">
                총 {sim.vocab.length}개 차원
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {sim.vocab.map((term, idx) => {
                const isInQuery = sim.termStats[idx]?.inQuery;
                return (
                  <span
                    key={`vocab-${term}`}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      isInQuery
                        ? 'bg-sky-500/20 text-sky-200 ring-1 ring-inset ring-sky-400/50'
                        : 'bg-[#090E1A] text-slate-400 ring-1 ring-inset ring-slate-800'
                    }`}
                  >
                    <span className="text-slate-500">{idx}:</span>
                    <span>{term}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* STEP 2: TF, DF, Smooth IDF Table                                  */}
        {/* ================================================================= */}
        <div id="step-2" className="mt-6 scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="font-mono text-xs font-semibold text-sky-400">Step 02</div>
              <h3 className="mt-1 text-lg font-semibold text-slate-50">
                단어별 TF(단어 빈도), DF(문서 빈도), Smooth IDF 계산
              </h3>
              <p className="mt-1 font-mono text-xs text-slate-400">
                idf(t) = ln((1 + N) / (1 + df(t))) + 1 &nbsp;·&nbsp; 현재 N = {activeDocs.length}
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-[#090E1A] p-1 border border-slate-800 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setOnlyQueryTermsStep2(false)}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  !onlyQueryTermsStep2
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                전체 어휘 ({sim.termStats.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyQueryTermsStep2(true)}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  onlyQueryTermsStep2
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                검색어 매칭만 ({sim.termStats.filter((t) => t.inQuery).length})
              </button>
            </div>
          </div>

          {sim.queryOovTokens.length > 0 && (
            <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
              <span className="font-semibold text-rose-300">OOV(어휘 외 단어) 제외: </span>
              검색어 토큰{' '}
              <span className="font-mono font-semibold">
                {sim.queryOovTokens.map((t) => `"${t}"`).join(', ')}
              </span>
              은 학습 문서(D1–D5) 어휘 사전에 없어 IDF가 부여되지 않으며 벡터 계산에서 제외됩니다.
            </div>
          )}

          <div className="mt-4 max-h-[340px] overflow-auto rounded-lg border border-slate-800">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-[#0D1424] text-slate-400">
                <tr className="border-b border-slate-800">
                  <th className="px-3 py-2.5 font-medium">Idx</th>
                  <th className="px-3 py-2.5 font-medium">Term</th>
                  {activeDocs.map((_, i) => (
                    <th key={`th-d-${i}`} className="px-2.5 py-2.5 text-right font-medium">
                      D{i + 1} TF
                    </th>
                  ))}
                  <th className="px-2.5 py-2.5 text-right font-medium text-sky-400">Query TF</th>
                  <th className="px-2.5 py-2.5 text-right font-medium">DF(t)</th>
                  <th className="px-3 py-2.5 text-right font-medium text-emerald-400">
                    Smooth IDF
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {visibleTermStats.map((stat) => (
                  <tr
                    key={stat.term}
                    className={
                      stat.inQuery
                        ? 'bg-sky-500/10 text-slate-100'
                        : 'bg-[#090E1A] text-slate-300 hover:bg-slate-900/60'
                    }
                  >
                    <td className="px-3 py-2 text-slate-500">{stat.index}</td>
                    <td className="px-3 py-2 font-semibold">
                      <span className={stat.inQuery ? 'text-sky-300' : 'text-slate-200'}>
                        {stat.term}
                      </span>
                    </td>
                    {stat.docTfs.map((tf, di) => (
                      <td
                        key={`${stat.term}-d${di}`}
                        className={`px-2.5 py-2 text-right ${
                          tf > 0 ? 'text-slate-100 font-medium' : 'text-slate-600'
                        }`}
                      >
                        {tf}
                      </td>
                    ))}
                    <td
                      className={`px-2.5 py-2 text-right ${
                        stat.queryTf > 0 ? 'text-sky-300 font-semibold' : 'text-slate-600'
                      }`}
                    >
                      {stat.queryTf}
                    </td>
                    <td className="px-2.5 py-2 text-right text-slate-300">{stat.df}</td>
                    <td className="px-3 py-2 text-right text-emerald-300 font-semibold">
                      {stat.idf.toFixed(6)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ================================================================= */}
        {/* STEP 3: Raw TF-IDF Matrix (DTM)                                   */}
        {/* ================================================================= */}
        <div id="step-3" className="mt-6 scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="font-mono text-xs font-semibold text-sky-400">Step 03</div>
              <h3 className="mt-1 text-lg font-semibold text-slate-50">
                문서별 Raw TF-IDF 행렬 (Document-Term Matrix)
              </h3>
              <p className="mt-1 font-mono text-xs text-slate-400">
                X[d, t] = tf(d, t) × idf(t) &nbsp;·&nbsp; 행렬 Shape: ({activeDocs.length},{' '}
                {sim.vocab.length})
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-[#090E1A] p-1 border border-slate-800 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setOnlyQueryColsStep3(false)}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  !onlyQueryColsStep3
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                전체 열 ({sim.vocab.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyQueryColsStep3(true)}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  onlyQueryColsStep3
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                검색어 관련 열 ({sim.termStats.filter((t) => t.inQuery).length})
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full border-collapse text-right font-mono text-xs tabular-nums">
              <thead className="bg-[#0D1424] text-slate-400">
                <tr className="border-b border-slate-800">
                  <th className="sticky left-0 z-10 bg-[#0D1424] px-3 py-2.5 text-left font-semibold text-slate-200">
                    문서 / 질의
                  </th>
                  {visibleDtmCols.map((col) => (
                    <th
                      key={`dtm-h-${col.term}`}
                      className={`whitespace-nowrap px-2.5 py-2.5 font-medium ${
                        col.inQuery ? 'text-sky-300' : 'text-slate-400'
                      }`}
                    >
                      {col.term}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sim.documents.map((doc) => (
                  <tr key={`dtm-row-${doc.docId}`} className="bg-[#090E1A]">
                    <td className="sticky left-0 z-10 bg-[#0D1424] px-3 py-2 text-left font-semibold text-slate-200">
                      {doc.label}
                    </td>
                    {visibleDtmCols.map((col) => {
                      const val = doc.rawTfidf[col.index] ?? 0;
                      const intensity = val > 0 ? Math.max(0.12, val / maxRawTfidf) : 0;
                      return (
                        <td
                          key={`dtm-${doc.docId}-${col.index}`}
                          className="px-2.5 py-2"
                          style={
                            val > 0
                              ? { backgroundColor: `rgba(16, 185, 129, ${(intensity * 0.28).toFixed(3)})` }
                              : undefined
                          }
                        >
                          <span className={val > 0 ? 'text-emerald-200 font-medium' : 'text-slate-700'}>
                            {val > 0 ? val.toFixed(3) : '0'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Query Row */}
                <tr className="bg-sky-950/30 border-t border-sky-500/30">
                  <td className="sticky left-0 z-10 bg-[#0F1E35] px-3 py-2.5 text-left font-semibold text-sky-300">
                    Query
                  </td>
                  {visibleDtmCols.map((col) => {
                    const val = sim.queryRawTfidf[col.index] ?? 0;
                    return (
                      <td key={`dtm-q-${col.index}`} className="px-2.5 py-2.5">
                        <span className={val > 0 ? 'text-sky-300 font-semibold' : 'text-slate-700'}>
                          {val > 0 ? val.toFixed(3) : '0'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ================================================================= */}
        {/* STEP 4: L2 Normalization & Unit Vector Verification               */}
        {/* ================================================================= */}
        <div id="step-4" className="mt-6 scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="border-b border-slate-800 pb-4">
            <div className="font-mono text-xs font-semibold text-sky-400">Step 04</div>
            <h3 className="mt-1 text-lg font-semibold text-slate-50">
              L2 정규화 (L2 Normalization) 및 단위 벡터 변환
            </h3>
            <p className="mt-1 font-mono text-xs text-slate-400">
              x̂ = x / ||x||₂ &nbsp;·&nbsp; 문서 길이 차이를 제거해 모든 비영(Non-zero) 벡터의 크기를
              ||x̂||₂ = 1.0000으로 통일
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {[
              ...sim.documents.map((doc) => ({
                id: doc.label,
                isQuery: false,
                rawNorm: doc.rawNorm,
                normalizedNorm: doc.normalizedNorm,
                l2Vector: doc.l2Vector,
              })),
              {
                id: 'Query (q̂)',
                isQuery: true,
                rawNorm: sim.queryRawNorm,
                normalizedNorm: sim.queryNormalizedNorm,
                l2Vector: sim.queryL2Vector,
              },
            ].map((row) => {
              const nonZeroTerms = sim.termStats
                .map((stat) => ({
                  term: stat.term,
                  val: row.l2Vector[stat.index] ?? 0,
                  inQuery: stat.inQuery,
                }))
                .filter((x) => x.val > 0)
                .sort((a, b) => b.val - a.val);

              const isZero = row.rawNorm === 0;

              return (
                <div
                  key={`l2-${row.id}`}
                  className={`rounded-lg border p-4 ${
                    row.isQuery
                      ? 'border-sky-500/40 bg-sky-950/20'
                      : 'border-slate-800 bg-[#090E1A]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-semibold ${
                        row.isQuery ? 'text-sky-300' : 'text-slate-200'
                      }`}
                    >
                      {row.id}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                      <span className="text-slate-400">
                        ||x||₂ = <span className="text-slate-200">{row.rawNorm.toFixed(4)}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-600">→</span>
                      <span
                        className={
                          isZero
                            ? 'font-semibold text-rose-400'
                            : 'font-semibold text-emerald-400'
                        }
                      >
                        ||x̂||₂ = {row.normalizedNorm.toFixed(4)}
                        {isZero ? ' (영벡터)' : ' (Unit)'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {nonZeroTerms.length === 0 ? (
                      <span className="font-mono text-xs text-rose-300/90">
                        영벡터 예외 처리: 분모 ||x||₂ = 0 이므로 나눗셈 없이 0 벡터 유지
                      </span>
                    ) : (
                      nonZeroTerms.map((item) => (
                        <span
                          key={`${row.id}-v-${item.term}`}
                          className={`rounded px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                            item.inQuery
                              ? 'bg-sky-500/15 text-sky-200 ring-1 ring-inset ring-sky-400/40'
                              : 'bg-[#111827] text-slate-400 ring-1 ring-inset ring-slate-800'
                          }`}
                        >
                          {item.term}: {item.val.toFixed(4)}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ================================================================= */}
        {/* STEP 5: Dot Product Cosine Similarity & Ranking Bar Chart         */}
        {/* ================================================================= */}
        <div id="step-5" className="mt-6 scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="flex flex-col gap-2 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono text-xs font-semibold text-emerald-400">Step 05</div>
              <h3 className="mt-1 text-lg font-semibold text-slate-50">
                내적(Dot Product) = 최종 코사인 유사도 점수 및 랭킹
              </h3>
              <p className="mt-1 font-mono text-xs text-slate-400">
                cos(d, q) = d̂ · q̂ = Σ (d̂_t × q̂_t) &nbsp;·&nbsp; 내림차순 정렬 (동점 시 Doc ID 오름차순)
              </p>
            </div>
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              양수 매칭 문서:{' '}
              <span className="font-semibold text-emerald-400">
                {sim.rankedDocuments.filter((d) => d.cosineScore > 0).length}
              </span>{' '}
              / {sim.documents.length}건
            </div>
          </div>

          {/* Korean Mode Comparative Impact Banner */}
          {mode === 'ko' && koAltSim && (
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-emerald-300">
                  현재 기준 ({koreanStrategy === 'morpheme' ? '형태소 어근 추출' : '단순 공백 분리'})
                </div>
                <div className="mt-1 font-mono text-xs text-slate-200 tabular-nums">
                  최고 유사도: {(sim.rankedDocuments[0]?.cosineScore ?? 0).toFixed(4)} · 양수 매칭{' '}
                  {sim.rankedDocuments.filter((d) => d.cosineScore > 0).length}건
                </div>
              </div>
              <div className="border-t border-emerald-500/20 pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                <div className="text-xs font-medium text-slate-400">
                  비교 대상 ({koreanStrategy === 'morpheme' ? '단순 공백 분리' : '형태소 어근 추출'})
                </div>
                <div className="mt-1 font-mono text-xs text-slate-300 tabular-nums">
                  최고 유사도: {(koAltSim.rankedDocuments[0]?.cosineScore ?? 0).toFixed(4)} · 양수
                  매칭 {koAltSim.rankedDocuments.filter((d) => d.cosineScore > 0).length}건
                </div>
              </div>
            </div>
          )}

          {/* Zero-Vector Query Handling */}
          {sim.isQueryZeroVector ? (
            <div className="mt-5 rounded-lg border border-rose-500/35 bg-rose-500/10 p-5 text-sm text-rose-200">
              <div className="font-semibold text-rose-300">
                영벡터(Zero-Vector) 예외 처리 발동 — 검색 결과 0건 반환
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-rose-200/90">
                입력된 검색어가 비어 있거나 불용어/OOV 단어만으로 구성되어 질의 벡터 노름이{' '}
                <code className="font-mono font-semibold">||q||₂ = 0</code>입니다.{' '}
                <code className="font-mono">src/search_engine.py</code> 구현 규칙에 따라 NaN 오류를
                방지하고 빈 결과 목록(<code className="font-mono">[]</code>)을 안전하게 반환합니다.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {sim.rankedDocuments.map((doc, rankIdx) => {
                const pct = Math.min(100, doc.cosineScore * 100);
                const isMatched = doc.cosineScore > 0;
                return (
                  <div
                    key={`rank-${doc.docId}`}
                    className={`rounded-lg border p-4 transition-colors ${
                      rankIdx === 0 && isMatched
                        ? 'border-emerald-500/45 bg-emerald-950/15'
                        : 'border-slate-800 bg-[#090E1A]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                            rankIdx === 0 && isMatched
                              ? 'text-emerald-400'
                              : isMatched
                              ? 'text-sky-400'
                              : 'text-slate-600'
                          }`}
                        >
                          #{rankIdx + 1}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-200 shrink-0">
                          {doc.label}
                        </span>
                        <span className="text-sm text-slate-300 truncate">{doc.rawText}</span>
                      </div>

                      <div className="font-mono text-sm font-semibold tabular-nums shrink-0">
                        <span
                          className={
                            rankIdx === 0 && isMatched
                              ? 'text-emerald-400'
                              : isMatched
                              ? 'text-sky-300'
                              : 'text-slate-600'
                          }
                        >
                          {doc.cosineScore.toFixed(4)}
                        </span>
                      </div>
                    </div>

                    {/* Horizontal Similarity Bar */}
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded bg-slate-800/90">
                      <div
                        className={`h-full rounded transition-all duration-200 ${
                          rankIdx === 0 && isMatched
                            ? 'bg-emerald-400'
                            : isMatched
                            ? 'bg-sky-400'
                            : 'bg-slate-700'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {/* Exact Dot-Product Term Breakdown */}
                    <div className="mt-2.5 font-mono text-[11px] text-slate-400 tabular-nums">
                      {doc.contributions.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-slate-500">내적 기여:</span>
                          {doc.contributions.map((c, idx) => (
                            <span key={`${doc.docId}-c-${c.term}`}>
                              {idx > 0 && <span className="text-slate-600 mr-2">+</span>}
                              <span className="text-sky-300">{c.term}</span>
                              <span className="text-slate-400">
                                ({c.docWeight.toFixed(3)}×{c.queryWeight.toFixed(3)}=
                                <span className="text-emerald-300">{c.product.toFixed(4)}</span>)
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-600">
                          공통 유효 토큰 없음 (내적 = 0.0000 · 상위 검색 결과 제외 대상)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
