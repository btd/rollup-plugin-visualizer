import { rolldown } from "rolldown";
import { rollup } from "rollup";
import { build } from "vite";
import { describe, expect, it } from "vitest";

import { visualizer, type PluginVisualizerOptions } from "../dist/plugin/index.js";
import type { VisualizerData } from "../shared/types.js";

const fixture = {
  name: "template-options-fixture",
  resolveId: (id: string) => id,
  load: () => "export const message = 'é😀' + Math.random();",
};

const bundlers = ["rollup", "rolldown", "vite"] as const;

const generateReport = async (
  bundler: (typeof bundlers)[number],
  options: PluginVisualizerOptions,
): Promise<VisualizerData> => {
  const input = "/template-options.js";
  const plugins = [
    fixture,
    visualizer({ template: "raw-data", filename: "report.json", emitFile: true, ...options }),
  ];
  const generate = async () => {
    if (bundler === "vite") {
      const result = await build({
        configFile: false,
        publicDir: false,
        logLevel: "silent",
        plugins,
        build: { write: false, minify: false, rolldownOptions: { input } },
      });
      if (Array.isArray(result) || !("output" in result)) throw new Error("Unexpected Vite output");
      return result.output;
    }
    const bundle = await (bundler === "rollup"
      ? rollup({ input, plugins })
      : rolldown({ input, plugins }));
    try {
      return (await bundle.generate({ format: "es" })).output;
    } finally {
      await bundle.close();
    }
  };
  const report = (await generate()).find((file) => file.fileName === "report.json");
  if (report?.type !== "asset") throw new Error(`${bundler} did not emit its report`);
  return JSON.parse(String(report.source));
};

describe.each(bundlers)("templateOptions.defaultSize with %s", (bundler) => {
  it.each([
    { defaultSize: "rendered" },
    { defaultSize: "gzip", gzipSize: true },
    { defaultSize: "brotli", brotliSize: true },
  ] as const)("stores $defaultSize in the report", async ({ defaultSize, ...options }) => {
    const { env } = await generateReport(bundler, { ...options, templateOptions: { defaultSize } });

    expect(env.templateOptions).toEqual({ defaultSize });
  });

  it("leaves the report unchanged when it is not set", async () => {
    const { env } = await generateReport(bundler, { gzipSize: true });

    expect(env).not.toHaveProperty("templateOptions");
  });

  it.each([
    { defaultSize: "gzip" },
    { defaultSize: "gzip", brotliSize: true },
    { defaultSize: "gzip", gzipSize: true, sourcemap: true },
    { defaultSize: "brotli" },
    { defaultSize: "brotli", gzipSize: true },
    { defaultSize: "brotli", brotliSize: true, sourcemap: true },
  ] as const)("fails when the size is not collected: %o", async ({ defaultSize, ...options }) => {
    await expect(
      generateReport(bundler, { ...options, templateOptions: { defaultSize } }),
    ).rejects.toThrow(`templateOptions.defaultSize is "${defaultSize}"`);
  });

  it("fails on an unknown size", async () => {
    await expect(
      generateReport(bundler, {
        gzipSize: true,
        templateOptions: { defaultSize: "gzipped" as "gzip" },
      }),
    ).rejects.toThrow("Unknown templateOptions.defaultSize: gzipped");
  });
});
