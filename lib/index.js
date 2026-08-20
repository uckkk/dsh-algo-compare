import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "算法耗时对比";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "algo_compare",
    description: "算法耗时对比：按参数精确计算，返回详细结果。",
    parameters: {"input_size":{"type":"number","required":true,"description":"输入规模 n"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const n = Number(a.input_size), perOp = 1e-9;
  const rows = [];
  const orders = [["O(log n)", Math.log2(n)], ["O(n)", n], ["O(n log n)", n * Math.log2(n)], ["O(n²)", n * n], ["O(n³)", n * n * n]];
  for (const [name, ops] of orders) {
    const sec = ops * perOp;
    rows.push({ order: name, time: sec < 1e-3 ? (sec * 1e6).toFixed(1) + "μs" : sec < 1 ? (sec * 1e3).toFixed(1) + "ms" : sec < 60 ? sec.toFixed(1) + "s" : sec > 3600 ? (sec / 3600).toFixed(1) + "h" : (sec / 60).toFixed(1) + "min" });
  }
  return { output: { input_size: n, comparison: rows, note: "n=" + n + " 时各复杂度耗时（按1e9 ops/s）。" } };
})(args),
  }));
}

export { apply, inject, name };
