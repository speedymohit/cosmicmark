# Contributing

Try the sample PDF before filing an issue. Include the browser, language, steps and expected result. Use fictional data. Avoid sharing student lists, signed files, private PDFs or copyrighted notes.

For code changes, fork the project, create a short-lived branch and follow the README setup. Run npm test, npm run build and the browser checks. When changing layouts, check a narrow touch screen and a desktop. Add regression tests for the behaviour you changed. Restore test screenshots before committing unless you intentionally updated the documentation.

Keep all document processing in the browser. Avoid network dependencies in the editor. Add translations for both languages in language.js. Describe the user-facing change in your pull request and link the related issue.

For releases, review the changelog, version and dependency lockfile. Push a version tag after local verification. The release job publishes the static ZIP only after the tests pass.
