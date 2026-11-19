Read BRIEF.md in the current directory, then the three files under example/ (a finished spec, its meta.json and its tests). Write three files in the current directory for the application BRIEF.md describes, in exactly the same form as the example:

- spec.md: what the app must do, for a developer who will see nothing else. Give every control its role and accessible name, give exact texts, exact starting data, and for anything a server does, the calls, their answers and their delays in milliseconds. There is no real backend: the server is described as calls that answer after a delay. Do not name any framework or library and do not say how to build it.
- meta.json: the same fields as the example. "kind" and "features" come from BRIEF.md. When BRIEF.md names a mistake, fill "mistake", "mistakeTitle" and "tempts", and word spec.md so that the plain reading leads to the mistake without mentioning it.
- e2e.spec.ts: Playwright tests of everything spec.md promises, written only from spec.md, finding elements by role and accessible name, importing `expect` and `test` from "../../kit/src/e2e.ts" as the example does. Count and compute expected values carefully; a wrong expectation is worse than a missing test.
- When BRIEF.md names a mistake, also write mistake.spec.ts: one or two tests that pass only when the mistake is not made, and that check something spec.md does not state.

Answer with one line when done.
