const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");

const here = __dirname;
const files = [
  ["task1_axis_fir_wrapper_paper_design.svg", "task1_axis_fir_wrapper_paper_design.png"],
  ["task2_axis_i2s_wrapper_paper_updates.svg", "task2_axis_i2s_wrapper_paper_updates.png"],
];

function padSvg(svgPath) {
  const padX = 180;
  const padY = 60;
  let svg = fs.readFileSync(svgPath, "utf8");

  if (svg.includes('data-lab3-padded="true"')) {
    const width = Number(svg.match(/\bwidth="([\d.]+)"/)?.[1] ?? 1800);
    const height = Number(svg.match(/\bheight="([\d.]+)"/)?.[1] ?? 1200);
    return { width, height };
  }

  const openTag = svg.match(/^<svg\b[^>]*>/)?.[0];
  const width = Number(openTag?.match(/\bwidth="([\d.]+)"/)?.[1]);
  const height = Number(openTag?.match(/\bheight="([\d.]+)"/)?.[1]);

  if (!openTag || !Number.isFinite(width) || !Number.isFinite(height)) {
    throw new Error(`Could not parse SVG dimensions for ${svgPath}`);
  }

  const paddedWidth = width + padX * 2;
  const paddedHeight = height + padY * 2;
  const nextOpenTag = openTag
    .replace(/\bwidth="[\d.]+"/, `width="${paddedWidth}"`)
    .replace(/\bheight="[\d.]+"/, `height="${paddedHeight}"`)
    .replace("<svg", `<svg data-lab3-padded="true" viewBox="0 0 ${paddedWidth} ${paddedHeight}"`);

  svg = svg.replace(openTag, `${nextOpenTag}\n  <g transform="translate(${padX}, ${padY})">`);
  svg = svg.replace(/<\/svg>\s*$/, "  </g>\n</svg>\n");
  fs.writeFileSync(svgPath, svg);

  return { width: paddedWidth, height: paddedHeight };
}

async function main() {
  for (const [src, dst] of files) {
    const svgPath = path.join(here, src);
    const { width, height } = padSvg(svgPath);
    const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
    execFileSync(chrome, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      `--window-size=${Math.ceil(width)},${Math.ceil(height)}`,
      `--screenshot=${path.join(here, dst)}`,
      `file:///${svgPath.replace(/\\/g, "/")}`,
    ], { stdio: "ignore" });
    console.log(dst);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
