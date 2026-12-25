# CosmicLekh PDF Watermark

Add Hindi, English or mixed text to selected pages of a PDF. Preview the result, change the colour, angle, size and opacity, then save a separate copy. Use the centre, top, bottom or repeating layout.

![Desktop preview of the sample document](preview.png)

## Windows

Install Node.js 22 or 24 with npm. Extract the entire project and double-click **Start-Watermark.bat**. The first run downloads dependencies. Keep the terminal open while editing. Close the terminal to stop the server.

## Manual start

From the project directory run

```sh
npm ci --omit=optional --ignore-scripts
npm start
```

Open http://127.0.0.1:4873/ in a recent Edge or Chrome browser. Stop with Ctrl+C.

## Use

1. Try the built-in sample or choose **Open PDF**. Drag and drop also works.
2. Enter your watermark, for example **मोहित कुमार**. Adjust the sliders and placement.
3. Leave Pages blank for the entire file or enter a selection such as `1,3-5`. Check the preview using the arrows.
4. Choose **Download PDF** and inspect the saved copy.

## Privacy and limitations

The local server only serves static application files on loopback. PDF processing runs in the browser. No upload service, account, analytics or API key is needed. The installed app can run offline.

The browser draws the text as a transparent image. The original page content remains in PDF form. The watermark is visual and can be removed by a PDF editor. It does not prevent copying. Use unlocked, unsigned PDFs. Editing can invalidate digital signatures. Large documents require enough free memory for both input and output.

## Tests

Run `npm test` for page selection and geometry tests. For the optional browser test, keep the server running, install Microsoft Edge and run the following in a second terminal.

```sh
npm install --no-save --package-lock=false playwright
node tests/browser.cjs
```

The browser test creates a four-page document in memory and checks the exported pages after reopening. It also writes preview.png and mobile.png using sample content.

## License

MIT for the application. Third-party packages retain their respective licenses, including PDF.js (Apache-2.0), pdf-lib (MIT) and Noto Sans Devanagari (OFL-1.1).
