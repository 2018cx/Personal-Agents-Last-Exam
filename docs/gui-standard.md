# GUI standard for App contributors

This page tells App authors what the GUI of an App must meet before the implementation is submitted. It has four parts: how to design the GUI, how to handle the data and pictures you collect, how to evaluate the GUI against the original platform, and how to check that it works. It adds to the GUI evidence in [Submission evidence](submission-evidence.md), section 1.

## 1. Design the GUI like the original platform

Reference: [PR #328](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/328), which added the [Lyra Cinemas reference App](../examples/apps/lyra/README.md) in `examples/apps/lyra/`.

Use Lyra as your example. Read the PR, open the App, run it, and build your GUI to the same level. Lyra sets the level, not the stack: you do not have to use React or a build step.

Your GUI should look and read like the original platform you named in your proposal:

- **Same layout.** Put the same information in the same places as the original page: navigation, lists, detail panels, forms, totals, status and confirmation. You do not need to copy branding or match pixels.
- **Same pages.** Give each workflow its own page or route where the original does, and make it reachable from visible navigation. Do not ship one generic shell, a table of raw records, or rows of `label: value`.
- **Pictures.** Add pictures wherever the original has them: covers, posters, product photos, maps, avatars, icons. Do not repeat one placeholder picture across records.
- **Data.** Fill the pages from your delivered dataset, and make the data read as real: varied names, titles, descriptions, prices and dates. Do not show `Item 12`, lorem text or values that follow an obvious pattern. Show dates, amounts and names the way the original shows them, not as raw timestamps, enum names or internal IDs.
- **One state.** The page and your MCP tools must read and write the same data.

## 2. Keep collected data and pictures local

To make the GUI read like the original platform, you will usually collect information and pictures from it.

- **Keep the raw material locally.** Crawled pages, raw data files and downloaded source pictures can stay on your own machine. You do not need to push them to GitHub.
- **Deliver the finished GUI.** What you submit is the completed, interactive HTML GUI, already filled with the data and pictures it shows. A reader should be able to open it and use it without your raw material.

## 3. Evaluate the GUI against the original platform

Reference: [PR #319](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/319), which added the [`gui-layout-compare` skill](../skills/env/skills/gui-layout-compare/SKILL.md) in `skills/env/skills/gui-layout-compare/`.

Run the skill on your pages as the PR and its `SKILL.md` describe, and commit its output in `apps/<app>/evidence/layout/`.

What to provide:

- **An HTML comparison page.** The skill writes `report/index.html`. It shows each of your pages beside the matching page of the original platform, with a similarity score.
- **Screenshots in pairs.** For the main page of each GUI workflow, provide a screenshot of your implementation and a screenshot of the original platform, in the same state and at the same viewport. Most of your implementation screenshots should have a matching original-platform screenshot.
- **The similarity score.** Compute it the way the skill does. Meet the skill's pass mark (0.5 by default) as far as you can. If a page scores below it, improve the page where practical, and explain the remaining difference beside the pair.
- **Screenshots without an original.** If you cannot provide the original-platform screenshot for a page, for example because it needs a real purchase, a paid account or a private record, say so beside that screenshot and give the reason. Use official documentation only when you cannot reach the original page at all.

## 4. Check that every control works

Before you submit, click through every page of your GUI yourself:

- Every navigation item, link, tab, button, filter, sort, pagination control, dialog and form must respond and give the expected result.
- No dead controls. A button that does nothing, opens an empty view, or reports success without changing anything is a defect. If a control is out of scope, remove it or show it disabled with the reason.
- The browser console shows no script errors or failed requests.
- Reload, back/forward and a direct visit to each route return the same page and state.
