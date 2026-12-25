# CosmicMark

[Open the live editor](https://cosmicmark-by-cosmiclekh.mohit-kushwa-5461.chatgpt.site) · [Sample CSV](example.csv) · [हिन्दी गाइड](HINDI.md) · [Report a bug or share feedback](https://github.com/speedymohit/cosmicmark/issues/new/choose)

CosmicMark is a free browser tool for teachers and publishers who want to mark PDFs without uploading their documents or student lists. It works with Hindi and English text, PNG and JPEG logos, and personalised copies from CSV.

![CosmicMark desktop preview](preview.png)

## Try a classroom batch

1. Open the editor with the built-in sample or choose one or more unlocked PDFs.
2. Choose **CSV names** and download the sample CSV. Replace the fictional names with your own list in a UTF-8 file with a `name` or `नाम` header.
3. Type a watermark such as `For {name} · Class 12`. Select a row to preview. Every name is exported, including duplicates.
4. Choose placement and opacity. On touch screens select **Custom** before dragging. Leave Pages blank or enter a range such as `1,3-5` that exists in every selected PDF.
5. Download and check the results before sharing. One output saves as PDF. Multiple outputs are numbered in a ZIP, grouped by PDF in selection order and then by CSV row. For two PDFs and three names, 001–003 correspond to the first PDF and 004–006 to the second. Names are omitted from archive filenames unless already present in the original PDF filename. Send each person only their own extracted copy.

Use **Text** for a single repeated label or **Logo** to place an image. Saved templates include text and layout in this browser, excluding images, CSV data and PDFs. Use Delete to remove a template on shared devices.

## Run locally

Use Node.js 22 or 24 with npm and recent Edge or Chrome. Windows users can extract the source and run Start-Watermark.bat. For manual setup run

```sh
npm ci --omit=optional --ignore-scripts
npm start
```

Visit http://127.0.0.1:4874/ and keep the terminal open. The first install needs internet. The local app can run offline afterward. Stop it with Ctrl+C. For static hosting, run `npm run build` and serve the contents of `dist/` over HTTP or HTTPS with JavaScript MIME types for .mjs files.

## Privacy and limits

- The editor processes documents in browser memory. The hosted site downloads application assets. Use the local build for offline work.
- Watermarks are visible images that PDF editors can remove. They provide no access control. Original page content stays in PDF form. Editing can invalidate signatures. Password-protected documents are unsupported.
- Batch limits are 200 outputs and 150 MiB of combined PDF data. Use smaller batches on low-memory devices. CSV must be below 1 MiB with names up to 100 characters. Logos can be up to 10 MiB.
- Use fictional documents when sharing feedback. Never post student information or private PDFs in issues.

## Verification and contributions

Run `npm test` for page geometry, filenames and CSV handling. With the local server running, use `npm run test:browser` in another terminal. The local test uses Edge and updates preview.png and mobile.png using synthetic inputs. CI uses Playwright Chromium. See [Contributing](CONTRIBUTING.md) and [Changelog](CHANGELOG.md).

## License

[MIT](LICENSE) for CosmicMark. The build includes notices for PDF.js, pdf-lib, Papa Parse, fflate and Noto Sans Devanagari in notices.txt.
