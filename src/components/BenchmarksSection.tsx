import {
  CLASS_METRICS,
  CONFUSION_MATRIX,
  INVERTED_INDEX_BENCHMARKS,
  MISCLASSIFIED_CASES,
  TF_VARIANTS_DATA,
} from '../data/projectData';

export function BenchmarksSection() {
  return (
    <section id="benchmarks" className="py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-sky-400">실측 실험 리포트 &amp; 보너스 벤치마크</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            분류 성능, 실제 오분류 5건 및 역색인 가속 실측
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-400">
            20 Newsgroups 4개 범주(Train 3,029건 · Test 758건, <code className="font-mono">random_state=42</code>)에서
            측정한 혼동 행렬, 오분류 기여도 분해, TF 변형 및 역색인 성능 비교입니다.
          </p>
        </div>

        {/* Row 1: Confusion Matrix + Per-Class Report */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 4x4 Confusion Matrix Heatmap */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-100">
                Test 혼동 행렬 (Confusion Matrix · 758건)
              </h3>
              <span className="font-mono text-xs text-emerald-400 tabular-nums">
                정답 701 / 758 (92.4802%)
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              행(Row): 실제 클래스 · 열(Col): LogisticRegression 예측 클래스
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-[11px] font-medium text-slate-500">
                      실제 \ 예측
                    </th>
                    {CLASS_METRICS.map((c) => (
                      <th key={`cm-h-${c.shortName}`} className="p-2 text-[11px] font-medium text-slate-300">
                        {c.shortName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CONFUSION_MATRIX.map((row, rIdx) => (
                    <tr key={`cm-r-${rIdx}`} className="border-t border-slate-800/80">
                      <td className="p-2 text-left font-medium text-slate-300">
                        {CLASS_METRICS[rIdx].shortName}
                      </td>
                      {row.map((val, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        const bgStyle = isDiag
                          ? { backgroundColor: `rgba(16, 185, 129, ${(0.18 + (val / 192) * 0.28).toFixed(2)})` }
                          : val > 0
                          ? { backgroundColor: `rgba(244, 63, 94, ${(0.08 + (val / 12) * 0.22).toFixed(2)})` }
                          : undefined;

                        return (
                          <td
                            key={`cm-${rIdx}-${cIdx}`}
                            style={bgStyle}
                            className={`border border-slate-800/70 px-3 py-3 font-semibold ${
                              isDiag
                                ? 'text-emerald-200'
                                : val > 0
                                ? 'text-rose-200'
                                : 'text-slate-600'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Per-Class Classification Report */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-100">
                범주별 분류 성능 지표 (Classification Report)
              </h3>
              <span className="font-mono text-xs text-sky-400 tabular-nums">
                Macro-F1: 0.925329
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              LogisticRegression(max_iter=1000, random_state=42) · 27회 반복 수렴
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-right font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3 text-left font-medium">카테고리</th>
                    <th className="px-2.5 py-2 font-medium">Precision</th>
                    <th className="px-2.5 py-2 font-medium">Recall</th>
                    <th className="px-2.5 py-2 font-medium text-emerald-400">F1-Score</th>
                    <th className="pl-2.5 py-2 font-medium">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {CLASS_METRICS.map((cls) => (
                    <tr key={cls.name}>
                      <td className="py-3 pr-3 text-left text-slate-200">{cls.name}</td>
                      <td className="px-2.5 py-3 text-slate-300">{cls.precision.toFixed(4)}</td>
                      <td className="px-2.5 py-3 text-slate-300">{cls.recall.toFixed(4)}</td>
                      <td className="px-2.5 py-3 font-semibold text-emerald-300">
                        {cls.f1.toFixed(4)}
                      </td>
                      <td className="pl-2.5 py-3 text-slate-400">{cls.support}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-slate-700 bg-[#090E1A] font-semibold">
                    <td className="py-3 pr-3 pl-2 text-left text-sky-300">Macro Average</td>
                    <td className="px-2.5 py-3 text-slate-200">0.9272</td>
                    <td className="px-2.5 py-3 text-slate-200">0.9246</td>
                    <td className="px-2.5 py-3 text-emerald-400">0.9253</td>
                    <td className="pl-2.5 pr-2 py-3 text-slate-300">758</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Row 2: 5 Actual Misclassified Test Cases */}
        <div className="mt-6 rounded-xl border border-slate-800 bg-[#111827] p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="text-base font-semibold text-slate-100">
              실제 Test 오분류 5건 기여도 분석 (Test ID: 3, 5, 13, 19, 25)
            </h3>
            <span className="font-mono text-xs text-slate-400">
              Δ = (b_ŷ − b_y) + Σ x_t (w_ŷ,t − w_y,t)
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 pr-3 font-mono font-medium">Test ID</th>
                  <th className="px-3 py-2.5 font-medium">실제 → 예측</th>
                  <th className="px-3 py-2.5 text-right font-mono font-medium">절편 차이</th>
                  <th className="px-3 py-2.5 text-right font-mono font-medium">최종 Δ</th>
                  <th className="px-3 py-2.5 font-medium">핵심 단어 기여 &amp; BoW 오분류 원인</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {MISCLASSIFIED_CASES.map((item) => (
                  <tr key={item.testId} className="align-top">
                    <td className="py-3.5 pr-3 font-mono font-semibold text-sky-400 tabular-nums">
                      #{item.testId}
                    </td>
                    <td className="px-3 py-3.5 font-mono whitespace-nowrap">
                      <span className="text-emerald-300">{item.actual}</span>
                      <span className="mx-1.5 text-slate-500">→</span>
                      <span className="text-rose-300">{item.predicted}</span>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-amber-300 tabular-nums">
                      +{item.interceptDiff.toFixed(4)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono font-semibold text-rose-300 tabular-nums">
                      +{item.margin.toFixed(4)}
                    </td>
                    <td className="px-3 py-3.5 leading-relaxed text-slate-300">
                      <div className="font-mono text-[11px] text-slate-400">{item.keySignals}</div>
                      <div className="mt-1 text-slate-200">{item.analysis}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Row 3: Bonus Benchmarks (Inverted Index Speedup & TF Variants + BM25) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Inverted Index Speedup */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-100">
                역색인(Inverted Index) 검색 지연 단축 실측
              </h3>
              <span className="font-mono text-xs text-emerald-400 tabular-nums">
                최대 점수 오차 0.0 · Top-5 일치 100%
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              인덱스 구축 0.4633s · BLAS 2스레드 3회 실행 중앙값 (우주 쿼리 기준 24.0746ms → 0.3283ms)
            </p>

            <div className="mt-5 space-y-4">
              {INVERTED_INDEX_BENCHMARKS.map((row) => {
                const speedup = row.denseMs / row.invertedMs;
                const invertedWidth = Math.max(2, (row.invertedMs / row.denseMs) * 100);
                return (
                  <div key={row.query} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-200">{row.query}</span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        Dense <span className="text-slate-300">{row.denseMs.toFixed(2)}ms</span> →
                        역색인 <span className="font-semibold text-emerald-400">{row.invertedMs.toFixed(4)}ms</span>
                        <span className="ml-2 text-sky-400">({speedup.toFixed(1)}×)</span>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-slate-800 overflow-hidden">
                        <div className="h-full bg-slate-500/70 rounded" style={{ width: '100%' }} />
                      </div>
                      <div className="h-1.5 w-full rounded bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 rounded"
                          style={{ width: `${invertedWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TF Variations & BM25 Summary */}
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                TF 변형 (Raw · Log · Double) 비교
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                동일 분할(Train 3,029 / Test 758) 분류 성능 및 우주 쿼리 Top-5 겹침
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-right font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-2 text-left font-medium">방식</th>
                      <th className="px-2 py-2 font-medium">Accuracy</th>
                      <th className="px-2 py-2 font-medium">Macro-F1</th>
                      <th className="pl-2 py-2 font-medium">Top-5 겹침</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {TF_VARIANTS_DATA.map((v) => (
                      <tr key={v.name}>
                        <td className="py-2.5 pr-2 text-left font-sans text-slate-200">
                          <div className="font-medium">{v.name}</div>
                          <div className="font-mono text-[10px] text-slate-500">{v.formula}</div>
                        </td>
                        <td className="px-2 py-2.5 text-slate-200">{v.accuracy.toFixed(2)}%</td>
                        <td className="px-2 py-2.5 text-emerald-300">{v.macroF1.toFixed(4)}</td>
                        <td className="pl-2 py-2.5 text-sky-300">{v.spaceOverlap.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-5">
              <div className="flex items-baseline justify-between">
                <h4 className="text-sm font-semibold text-slate-100">BM25 Okapi 수식 검증</h4>
                <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                  오차 2.2204e-16
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                파라미터 <code className="font-mono text-slate-200">k1=1.5, b=0.75</code>로 Toy
                코퍼스 3건(<code className="font-mono">["cat","sat","sat"]</code>,{' '}
                <code className="font-mono">["cat","dog"]</code>,{' '}
                <code className="font-mono">["dog"]</code>)을 독립 수식과 대조해 기대 점수{' '}
                <code className="font-mono text-sky-300">[1.5909, 0.4700, 0.0000]</code>과 정밀
                일치(기준 <code className="font-mono">1e-6</code> 통과)를 확인했습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
