import type { VisualizerData } from "../shared/types.js";

export interface TemplateOptions {
  /**
   * Size selected when a chart with a size selector opens.
   * 'gzip' and 'brotli' fail the build if that size is not collected.
   *
   * @default 'rendered'
   */
  defaultSize?: "rendered" | "gzip" | "brotli";
}

export const getTemplateOptionsError = (
  { defaultSize }: TemplateOptions,
  { gzip, brotli }: Pick<VisualizerData["options"], "gzip" | "brotli">,
): string | undefined => {
  if (defaultSize === undefined || defaultSize === "rendered") return undefined;
  if (defaultSize !== "gzip" && defaultSize !== "brotli")
    return `Unknown templateOptions.defaultSize: ${String(defaultSize)}`;
  if (defaultSize === "gzip" ? gzip : brotli) return undefined;
  return `templateOptions.defaultSize is "${defaultSize}", but ${defaultSize} sizes are not collected. Enable ${defaultSize}Size and disable sourcemap.`;
};
