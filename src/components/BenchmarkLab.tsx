import { useMemo, useState } from "react";
import { Info, Table2 } from "lucide-react";
import {
  BENCHMARK_DATA,
  METRIC_OPTIONS,
  type MetricKey,
  type ScaleKey,
  type ToolBenchRow,
} from "@/data/ojData";
import { RichText } from "@/components/RichText";

const SCALES: ScaleKey[] = [1000, 5000, 10000];

function getMetricValue(row: ToolBenchRow, metric: MetricKey, p: 0 | 1): number {
  const val = row[metric];
  return Array.isArray(val) ? val[p] : val;
}

export function BenchmarkLab() {
  const [scale, setScale] = useState<ScaleKey>(10000);
  const [metric, setMetric] = useState<MetricKey>("footprint");
  const [percentile, setPercentile] = useState<0 | 1>(0);
  const [showTable, setShowTable] = useState(false);

  const meta = useMemo(
    () => METRIC_OPTIONS.find((m) => m.key === metric) ?? METRIC_OPTIONS[0],
    [metric]
  );

  const rows = BENCHMARK_DATA[scale];
  const values = rows.map((row) => ({
    row,
    value: getMetricValue(row, metric, percentile),
  }));
  const maxVal = Math.max(...values.map((v) => v.value));
  const minVal = Math.min(...values.map((v) => v.value));

  const ojVal = values.find((v) => v.row.tool === "oj")?.value ?? 1;
  const viteVal = values.find((v) => v.row.tool === "vite")?.value ?? 1;
  const fbmVal = values.find((v) => v.row.tool === "vite-fbm")?.value ?? 1;

  const isMemory = metric === "footprint" || metric === "treeRss";
  const vsViteRatio = viteVal / ojVal;
  const vsFbmRatio = fbmVal / ojVal;

  let calloutTitle = "";
  let calloutSub = "";
  if (isMemory) {
    calloutTitle = `${vsViteRatio.toFixed(1)}× 更省`;
    calloutSub = `对比 Vite 默认（比 fbm 省 ${vsFbmRatio.toFixed(1)}×）`;
  } else if (vsViteRatio >= 1.05) {
    calloutTitle = `${vsViteRatio.toFixed(1)}× 更快`;
    calloutSub = `对比 Vite 默认：${viteVal}${meta.unit} 降至 ${ojVal}${meta.unit}`;
  } else if (vsViteRatio >= 0.92) {
    calloutTitle = "持平";
    calloutSub = `对比 Vite 默认（${viteVal}${meta.unit} vs ${ojVal}${meta.unit}）`;
  } else {
    calloutTitle = `${(ojVal / viteVal).toFixed(2)}×`;
    calloutSub = "相对 Vite 默认耗时比";
  }

  return (
    <section id="benchmarks" className="section">
      <div className="container">
        <div className="section-header section-header--split">
          <div className="section-header__copy">
            <div className="eyebrow">Benchmarks · oj v0.5.20</div>
            <h2 className="section-title">用真实组件树说话的性能实验室</h2>
            <p className="section-lead">
              基于 fanout-10 生成的 React 组件树（1,000 / 5,000 / 10,000 个组件），使用 Playwright 实测 save-to-paint，对比 Vite 8.4.0 默认模式与实验性 bundled dev 模式（vite-fbm）。
            </p>
          </div>
          <div className="segmented" role="group" aria-label="组件规模">
            {SCALES.map((s) => (
              <button
                key={s}
                type="button"
                className={`segmented__btn${scale === s ? " is-active" : ""}`}
                onClick={() => setScale(s)}
              >
                {s.toLocaleString()} 组件
              </button>
            ))}
          </div>
        </div>

        <div className="bench-toolbar">
          <div className="segmented" role="tablist" aria-label="对比指标">
            {METRIC_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={metric === opt.key}
                className={`segmented__btn${metric === opt.key ? " is-active" : ""}`}
                onClick={() => setMetric(opt.key)}
              >
                {opt.label.split(" ")[0]}
              </button>
            ))}
          </div>

          {meta.isPercentile && (
            <div className="segmented" role="group" aria-label="分位数选择">
              <button
                type="button"
                className={`segmented__btn${percentile === 0 ? " is-active" : ""}`}
                onClick={() => setPercentile(0)}
              >
                p50 中位数
              </button>
              <button
                type="button"
                className={`segmented__btn${percentile === 1 ? " is-active" : ""}`}
                onClick={() => setPercentile(1)}
              >
                p95 尾延迟
              </button>
            </div>
          )}
        </div>

        <div className="bench-card">
          <div className="bench-card__head">
            <div>
              <h3 className="bench-card__title">
                {scale.toLocaleString()} 组件 · {meta.label}
                {meta.isPercentile ? ` (${percentile === 0 ? "p50" : "p95"})` : ""}
              </h3>
              <p className="bench-card__desc">
                <RichText text={meta.description} /> 数值越低越优。
              </p>
            </div>
            <div className="bench-callout">
              <div className="bench-callout__val">{calloutTitle}</div>
              <div className="bench-callout__label">{calloutSub}</div>
            </div>
          </div>

          <div className="bench-bars">
            {values.map(({ row, value }) => {
              const pct = Math.max(4, Math.round((value / maxVal) * 100));
              const fillClass =
                row.tool === "oj"
                  ? "bench-fill--oj"
                  : row.tool === "vite"
                    ? "bench-fill--vite"
                    : "bench-fill--fbm";
              const isBest = value === minVal;
              return (
                <div key={row.tool}>
                  <div className="bench-row__meta">
                    <div className="bench-row__name">
                      <span className="bench-row__title-line">
                        <span>{row.label}</span>
                        {isBest && (
                          <span className={`bench-best-tag${row.tool === "oj" ? " bench-best-tag--oj" : ""}`}>
                            最优
                          </span>
                        )}
                      </span>
                      <span className="bench-row__sub">{row.sublabel}</span>
                    </div>
                    <div className={`bench-row__value${row.tool === "oj" ? " bench-row__value--oj" : ""}`}>
                      {value.toLocaleString()} {meta.unit}
                    </div>
                  </div>
                  <div className="bench-track">
                    <div className={`bench-fill ${fillClass}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bench-footer-row">
            <p className="bench-method">
              测试环境：Linux x64 VM（AMD EPYC 7B13，56 核），Chromium 143，5 次冷/热启动循环与 10 次 HMR 编辑；内存统计方法修正致谢 lovablelabs/oj #202。
            </p>
            <button
              type="button"
              id="toggle-raw-table"
              className="btn--ghost"
              onClick={() => setShowTable((prev) => !prev)}
            >
              <Table2 size={14} />
              <span>{showTable ? "隐藏完整数据表" : "展开完整数据表"}</span>
            </button>
          </div>

          {showTable && (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>工具</th>
                    <th>冷启动 (p50/p95)</th>
                    <th>热启动 (p50/p95)</th>
                    <th>页面重载 (p50/p95)</th>
                    <th>HMR (p50/p95)</th>
                    <th>Tree RSS</th>
                    <th>Footprint</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.tool} className={row.tool === "oj" ? "is-oj" : ""}>
                      <td>{row.label}</td>
                      <td className="num-mono">
                        {row.coldStart[0]}/{row.coldStart[1]}ms
                      </td>
                      <td className="num-mono">
                        {row.warmStart[0]}/{row.warmStart[1]}ms
                      </td>
                      <td className="num-mono">
                        {row.reload[0]}/{row.reload[1]}ms
                      </td>
                      <td className="num-mono">
                        {row.hmr[0]}/{row.hmr[1]}ms
                      </td>
                      <td className="num-mono">{row.treeRss}MB</td>
                      <td className="num-mono">{row.footprint}MB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bench-honesty">
          <div className="honesty-note">
            <div className="honesty-note__title">
              <Info size={16} /> 坦诚披露：生产构建耗时 (<code className="inline-code">oj build</code>)
            </div>
            <p>
              在 10,000 组件应用上，<code className="inline-code">oj build</code> 与 <code className="inline-code">vite build</code> 输出体积完全一致（均为 <strong>1.9 MB JS</strong>）。目前构建速度上，oj 冷缓存为 <strong>1122 ms</strong>、预热缓存为 <strong>959 ms</strong>，仍慢于 Vite 的 <strong>734 ms</strong>（7 次交替运行中位数）。
            </p>
          </div>
          <div className="honesty-note">
            <div className="honesty-note__title">
              <Info size={16} /> 为什么不比较强制 GC RSS？
            </div>
            <p>
              Node 可通过 Inspector 暴露外部强制 GC 接口，而内嵌 V8 未以对称方式暴露。为避免不公平对比，OJ 只呈现整个进程树的真实驻留集（RSS）与共享页只计一次的 PSS / Physical Footprint。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
