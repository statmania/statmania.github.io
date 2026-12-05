# CLAUDE.md (question/)

## MCQ papers
- Every MCQ paper must include all 3 question types:
  1. **Single** — one question, four choices.
  2. **Multiple Completion Statements (MCS)** — statements i, ii, iii followed by "Which one is correct?" with choices like `i and ii` / `i and iii` / `ii and iii` / `i, ii and iii`.
  3. **Situation set** — a shared stem/table introduced by "Answer the next N questions based on the following information", followed by N questions.
- Use `\choice{a}{b}{c}{d}{answer}` and the format of `exam_format_mcq.tex`; see `mgcc42/mgcc42_stat1_test_mcq_2026.tex` for examples of MCS and situation sets.

## MCQ layout: two columns by default
- MCQ question papers in the college subfolders (`mgcc42/`, `mgcc43/`, `mgcc44/`, `scc45/`, etc.) use the two-column layout unless the user says otherwise. Example: `mgcc44/stat1_mgcc44_t3_mcq_2026_2col.tex`.
- This sets the default for new or reworked papers. Don't convert old papers unless asked.
- Layout: `exam` class at 10pt on legal paper; header and N.B. across the page; questions in `multicols{2}` with `\raggedcolumns` and a column rule; aim for one page per set.
- `\choice` must measure `\linewidth`, not `\textwidth` (copy the macros from the example, not from `exam_format_mcq.tex`, which is still one-column).
- Never split a question across columns (`\par\nobreak` in the choice macros and inside multi-paragraph questions).
- Keep a situation set in one column: put it in a `minipage` with its own `questions` environment, and set the question counter before and after it.

## Building PDFs
- Build every `.tex` file with `latexmk path/to/file.tex`, not plain `pdflatex`. `~/.latexmkrc` puts `.aux`, `.log`, `.out` and other helper files in `.build/` beside the source and keeps the PDF next to the `.tex` file.

## Notes
- When the user writes "note it" (in any case), append the instruction to this file.

## Exam papers before the exam: use a branch
- Putting an upcoming exam paper in a separate branch (and pushing that branch) is safe, even though the repository is public: students are not connected to the internet, and they would not find it from a repo branch even if online. No need to ask again before pushing such a branch.
- Keep the paper, and any bank changes that contain its questions, off `master` until the user says to merge (after the exam).
- Current: branch `mgcc43-pretest-2026` (worktree `../smroot-pretest` from the repo root) holds the pre-test papers, CQ bank additions and the Stat 2 additions to `stat_mcq_bank.tex` (probability, random variables, expectation, binomial, Poisson and normal distribution). Merge on or after 2026-12-14, when the user asks. Until then, edit those parts of the banks on that branch, not on `master`. After the merge, rebuild both bank PDFs and `stat-prob.html`.

## Source for MCQs
- Always refer to `stat_mcq_bank.tex` first when making an MCQ paper (Stat 1 under the `PAPER 1` comment line, Stat 2 under `PAPER 2`). It is organised by `\section` (chapter) and `\subsection` (topic, e.g. Arithmetic Mean); question type is shown by the markers, not by headings. Reuse its questions where possible; write new ones only to fill gaps.
- Questions written by Claude (not from the bank) are saved in `stat1_mcq_claude_drafts.tex` for reuse; append new ones there.
- Known bank errors (don't reuse as-is): the trees situation set (radius 0-10 ... 30-40) third question "percent between 20 and 40" is keyed `a` (44%) but the correct answer is 56%. Verify keys when pulling from the bank.

## Paper composition preferences
- Include some mathematical questions from Chapter 1 (summation / sigma notation problems).
- Chapter 3 (arithmetic and weighted mean) limited to at most 4 questions in a paper unless told otherwise.
- No similar questions in one paper (e.g. several near-identical sigma-notation or "which is discrete" items, or repeated primary/secondary data items). Use maximum variation: spread topics across the whole chapter (history/definitions, population & variables, scales, sigma notation, data sources, charts, class intervals, etc.), one question per topic.
- Bank error: stem-and-leaf set (data 18,21,...,42) keys the median as 31, but the median of those 12 values is 28.5.
- Bank errors (flawed, don't reuse): "Which one is product of square?" (∏x_i² and (∏x_i)² are equal).
- "Infinite population" items (Milky Way stars, red blood cells) are fine to use: treat them as practically infinite.

## The single bank: `stat_mcq_bank.tex`
- `stat_mcq_bank.tex` (in `question/`) holds all MCQs for both papers, with its own preamble, title page, contents and one answer key per paper. It is the file the user edits and the only source of truth. Add, edit and reorder questions there; LaTeX numbers them (restarting at 1 for each paper).
- Search it (grep by `\section`/`\subsection`/text) when composing papers. Don't query `mcqbank.db` for questions.
- When adding to it, keep the structure: `\section`, `\subsection`, `\question ... \choice{}{}{}{}{x}` (answer = last `{}`), and the markers `% Situation Set Starts/Ends`, `% Multiple Completion Starts/Ends`. Keep the `% ===== PAPER n =====` comment lines.
- A `\subsection` names a topic, never a question type. Within a topic: singles, then MCS, then situation sets. Put MCS markers inside set markers if a set contains an MCS question. A set spanning several topics goes under the most advanced one (or a `Mixed` subsection at the chapter end); don't split it. Put tables inside questions or sets in `\begin{table}[H]` so they don't float away.
- Images live in `question/img/`; paths are relative to `question/` (e.g. `img/x.png`, `../slide/img/x.jpg`).
- Build: `latexmk stat_mcq_bank.tex` (see "Building PDFs").
- `build_quiz.py` reads it (plus the course banks via the `../courses` symlink) to generate `stat-prob.html`; re-run after bank changes when the user wants the quiz page updated. The quiz topic is the `\subsection` name. Edit the page through the template in `build_quiz.py` (including the Google Analytics snippet), not the generated HTML.

## Creative question bank: `stat_cq_bank.tex`
- `stat_cq_bank.tex` holds the creative and short questions for both papers (`book` class, one `\part` per paper, chapters restarting at 1). It is the only source for CQs. Build: `latexmk stat_cq_bank.tex`.
- `\fillin{...}` in it prints a red review note.

## Slide links
- Slides in `slide/` link to `../question/stat_mcq_bank.pdf` and `../question/stat_cq_bank.pdf`. Both PDFs are tracked in git; rebuild and commit them after bank changes so the links serve current content.

## The old `bank/` folder
- Removed from the repo. Its images are in `question/img/`; the former per-paper files are in git history. Don't recreate it.

## Database and database tools (not in use)
- The user left `mcqbank.db` because editing and renumbering in the DB was inconvenient. The DB is a stale copy; don't edit it or treat it as current unless the user asks.
- Related scripts: `build_mcqbank.py` (banks -> DB), `make_bank_pdf.py` (DB -> `stat_mcq_bank_db.pdf`), `mcq_app.py` / `make_paper.py` / `paper_template.tex` (Streamlit paper builder, reads the DB).
- `build_mcqbank.py` and `make_bank_pdf.py` no longer run: they read the removed `bank/archive/` files.
- If the DB is wanted again: `build_mcqbank.py` would need to read `stat_mcq_bank.tex`, and to assign `serial` in bank order (it gives new questions the next serial at the end, which breaks the trigger-maintained `actual_serial`). Image paths stored in the DB are still relative to the old `bank/`. The DB also has one hand edit not in the bank (serial 99, stem-and-leaf key written as `2$\vert1$`).
