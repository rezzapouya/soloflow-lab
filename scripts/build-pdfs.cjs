const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  // Product-specific HTML pages are generated for every language before this workflow runs.
const languages = ["en", "fa", "zh", "es", "pt", "de", "ja", "ko", "hi", "ar", "fr", "ru"];
  const products = ["ai-creator-starter-kit", "solo-business-os", "ai-tool-decision-matrix"];
  fs.mkdirSync("pdf", { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  try {
    const jobs = [
      ...languages.map(lang => ({ lang, file: `${lang}.html`, output: `${lang}.pdf` })),
      ...languages.flatMap(lang => products.map(product => ({
        lang, file: `${lang}-${product}.html`, output: `${lang}-${product}.pdf`
      })))
    ];
    for (const job of jobs) {
      const source = path.resolve(job.file);
      if (!fs.existsSync(source)) throw new Error(`Missing page: ${source}`);
      const page = await browser.newPage({ locale: job.lang });
      await page.goto("file://" + source, { waitUntil: "load" });
      await page.emulateMedia({ media: "print" });
      await page.pdf({
        path: path.resolve(`pdf/${job.output}`),
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: "16mm", right: "15mm", bottom: "18mm", left: "15mm" },
        displayHeaderFooter: true,
        headerTemplate: "<div></div>",
        footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#667085"><span class="pageNumber"></span> / <span class="totalPages"></span> · SoloFlow Lab</div>'
      });
      await page.close();
      console.log(`Rendered pdf/${job.output}`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
