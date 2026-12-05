# question/

Statistics question banks (paper 1 and 2), the exam papers built from them, and the tools around them.

## Building PDFs

Build with `latexmk`. It reads `~/.latexmkrc`, puts `.aux`, `.log` and other helper files in a hidden `.build/` folder, keeps the PDF beside its `.tex` file, and runs LaTeX as many times as needed. It works from any folder:

```
latexmk stat_mcq_bank.tex
latexmk mgcc44/stat1_mgcc44_t3_cq_2026.tex
```

The `~/.latexmkrc` in use:

```perl
$pdf_mode = 1;           # build PDFs with pdflatex
$aux_dir = '.build';     # aux, log and other helper files go here
$out_dir = '.';          # PDF stays beside the .tex file
$emulate_aux = 1;        # lets $aux_dir work with TeX Live (already the default in latexmk 4.88)
$do_cd = 1;              # work in the .tex file's folder
```

Plain `pdflatex` ignores that file: it writes the PDF and helper files into the folder it is run from. `latexmk -c file.tex` removes helper files.

## Workflow

1. **Bank first.** Edit `stat_mcq_bank.tex` (MCQ) or `stat_cq_bank.tex` (creative and short questions). Each holds both papers; add or reorder questions anywhere and LaTeX numbers them. New questions written for a paper go into the bank too.
2. **Build the bank**, then commit the `.tex` and `.pdf`: the lecture slides link to the PDFs.
3. **Quiz page** (after MCQ changes, when wanted): `python3 build_quiz.py` writes `stat-prob.html`.
4. **Exam paper.** Copy the questions into a paper in the college folder (e.g. `mgcc44/`). Pick MCQs by the numbers shown in `stat_mcq_bank.pdf`; numbers change when questions are added, so use a freshly built PDF.
5. **Build the paper** and check the PDF.

## Exam paper format (`mgcc44/`)

| File | Contents |
|---|---|
| `stat1_mgcc44_t3_mcq_2026_2col.tex` | MCQ, 25 marks, 25 minutes, four sets (Ka, Kha, Ga, Gha), two columns, one page per set. **Default** |
| `stat1_mgcc44_t3_mcq_2026.tex` | The same sets in one column |
| `stat1_mgcc44_t3_mcq_2026_key.tex` | The same four sets, followed by the four answer keys |
| `stat1_mgcc44_t3_cq_2026.tex` | Creative, 50 marks, 2 hours 35 minutes, answer any five of six |

- **Header:** left, Q/Setter and H/Dept /Moderator signature boxes; centre (left-aligned), college, exam, subject and class; right, a box with Subject Code (and Set Code on MCQs); then Time and Marks. One font and size throughout.
- **Sets:** the question order differs between sets. A situation set stays together, in its own order. Each set starts on a new page.
- **Editing:** each set is written out in full, and the key is a separate file. Make a change to a question in all four sets, in all three MCQ files.
- **Layout:** MCQ papers in all college subfolders are two-column by default (see `CLAUDE.md`).
- **Creative questions:** (a) to (d), worth 1 + 2 + 3 + 4 marks.

## Files

| File | Purpose |
|---|---|
| `stat_mcq_bank.tex` / `.pdf` | MCQ bank, both papers. **Edit this** |
| `stat_cq_bank.tex` / `.pdf` | Creative and short question bank, both papers. **Edit this** |
| `img/` | Images used by the banks and exam papers |
| `build_quiz.py` | Builds the quiz page `stat-prob.html` from the MCQ bank and the course banks |
| `stat1_mcq_claude_drafts.tex` | Questions written by Claude, not yet in the bank |
| `demo_sinlge_question.txt` | Question templates to copy |
| `CLAUDE.md` | Rules and notes for Claude |

## Writing MCQs

- One question: `\question ...` followed by `\choice{a}{b}{c}{d}{answer}`; the last `{}` is the key.
- Group by `\section` (chapter) and `\subsection` (topic).
- Keep the `% Situation Set Starts/Ends` and `% Multiple Completion Starts/Ends` markers around those blocks, and the `PAPER n` comment lines.
- Image paths are relative to `question/`, e.g. `img/x.png`.
- Every MCQ paper needs all three types: **single**, **multiple completion** (i/ii/iii + "Which one is correct?"), and **situation set** ("Answer the next N questions based on..."). See `stat_mcq_bank.tex` and `CLAUDE.md` for the format.

## Paper rules (see `CLAUDE.md`)

- Draw questions from the bank first.
- No near-duplicate questions; spread topics across the chapter.
- Some maths questions from chapter 1; at most 4 from chapter 3.
- Check keys (known bank errors are listed in `CLAUDE.md`).

## Database tools (not in use)

`mcqbank.db` is an old SQLite copy of the MCQ banks and is not kept up to date. `build_mcqbank.py` and `make_bank_pdf.py` no longer run, as they read files that have been removed. See `CLAUDE.md` before using any of the database tools again.
