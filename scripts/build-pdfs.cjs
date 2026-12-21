const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const languages = ["en", "fa", "zh", "es", "pt", "de", "ja", "ko", "hi", "ar", "fr", "ru"];
  fs.mkdirSync("pdf", { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  try {
    for (const lang of languages) {
      const source = path.resolve(`${lang}.html`);
      if (!fs.existsSync(source)) throw new Error(`Missing localized page: ${source}`);
      const page = await browser.newPage({ locale: lang === "fa" || lang === "ar" ? "fa" : lang });
      await page.goto("file://" + source, { waitUntil: "load" });
      await page.emulateMedia({ media: "print" });
      await page.pdf({
        path: path.resolve(`pdf/${lang}.pdf`),
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: "16mm", right: "15mm", bottom: "18mm", left: "15mm" },
        displayHeaderFooter: true,
        headerTemplate: "<div></div>",
        footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#667085"><span class="pageNumber"></span> / <span class="totalPages"></span> · SoloFlow Lab</div>'
      });
      await page.close();
      console.log(`Rendered pdf/${lang}.pdf`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
