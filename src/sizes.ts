import { SizeKey, VisualizerData } from "../shared/types";

export const LABELS: Record<SizeKey, string> = {
  renderedLength: "Rendered",
  gzipLength: "Gzip",
  brotliLength: "Brotli",
};

export const getAvailableSizeOptions = (options: VisualizerData["options"]): SizeKey[] => {
  const availableSizeProperties: SizeKey[] = ["renderedLength"];
  if (options.gzip) {
    availableSizeProperties.push("gzipLength");
  }
  if (options.brotli) {
    availableSizeProperties.push("brotliLength");
  }

  return availableSizeProperties;
};

export const getDefaultSize = ({ env, options }: VisualizerData): SizeKey => {
  if (env.defaultSize === "gzip" && options.gzip) return "gzipLength";
  if (env.defaultSize === "brotli" && options.brotli) return "brotliLength";
  return "renderedLength";
};
