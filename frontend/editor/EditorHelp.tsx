import { l } from '../i18n.ts';
import { linkPrivacy } from '../linkPrivacy';
import { useRef } from 'preact/hooks';
import { CalendarDays, CircleHelp, ImagePlus, Link2, ListChecks, Table2, X } from 'lucide-preact';
import type { ComponentChildren } from 'preact';

function Topic({
  title,
  icon: Icon,
  children,
  expanded,
}: {
  expanded: boolean;
  title: string;
  icon: typeof CalendarDays;
  children: ComponentChildren;
}) {
  return (
    <details open={expanded}>
      <summary>
        <Icon />
        {title}
      </summary>
      <div>{children}</div>
    </details>
  );
}

export function EditorHelp({ visual = false }: { visual?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = visual ? 'visual-help-title' : 'editor-help-title';
  return (
    <>
      <button
        class="icon help-trigger"
        type="button"
        aria-label={l('Editor help')}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <CircleHelp />
      </button>
      <dialog closedby="any" ref={dialog} class="editor-help" aria-labelledby={heading}>
        <div>
          <div class="row">
            <h2 id={heading} class="grow">
              {l('Writing guide')}
            </h2>
            <button
              type="button"
              class="icon"
              aria-label={l('Close help')}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <a class="help-more" href="./#schreibhilfe" target="_blank" {...linkPrivacy}>
            {l('Full guide ↗')} <small>{l('New tab')}</small>
          </a>
          {visual && (
            <p>
              {l(
                'Write directly in the editor. Enter starts a paragraph or continues a list. Shift+Enter inserts a line break. Select a whole link and click the link icon to change its destination. Use the image controls to edit its display size and alt text. The scissors move selected text to a new note after confirmation. For complex Markdown or when the scissors are unavailable, switch to the Markdown editor.',
              )}
            </p>
          )}
          {visual && (
            <p>
              {l('Use')} <code>-</code>, <code>*</code> {l('or')} <code>1.</code>{' '}
              {l(
                'followed by a space at the start of a paragraph to create a list. You can turn these shortcuts off in editor settings.',
              )}
            </p>
          )}
          <QuickGuide />
          <EditorTopics />
          <p>
            {l(
              'Use the gear icon or your profile to change the font for entries and notes. You can set serif fonts separately for app headings and Markdown headings.',
            )}
          </p>
        </div>
      </dialog>
    </>
  );
}

const formats = [
  ['# to ######', 'Headings'],
  ['**B**  *I*  ~~S~~', 'Bold, italic, strikethrough'],
  ['`x`  or  ```', 'Code or code block'],
  ['- A · 1. A', 'Lists'],
  ['- [ ] · - [x]', 'Tasks'],
  ['> A · ---', 'Quote or divider'],
  ['| A | B |', 'Table'],
  ['[A](URL) · [[', 'Web link or note'],
  ['![Image](…)', 'Use the image icon'],
  ['{width=320}', 'Width after )'],
  ['{height=180}', 'Height after )'],
  ['Blank line  ·  2 spaces', 'Paragraph or line break'],
];

function QuickGuide() {
  return (
    <dl class="format-guide">
      {formats.map(([code, label]) => (
        <div>
          <dt>
            <code>{l(code)}</code>
          </dt>
          <dd>{l(label)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HelpPage() {
  return (
    <main class="editor-help help-page">
      <h1>{l('Writing guide')}</h1>
      <p>
        {l(
          'Write in Markdown. Switch to reading view to see the formatting. Ctrl/⌘ + Z undoes changes even after you switch to reading view.',
        )}
      </p>
      <QuickGuide />
      <h2>{l('Paragraphs and text')}</h2>
      <p>
        {l(
          'Leave a blank line between paragraphs. End a line with two spaces or a backslash for a line break. A backslash before punctuation such as',
        )}{' '}
        <code>\*</code> {l('displays the character literally.')}
      </p>
      <p>
        {l('Start a heading with one to six hash marks and a space.')} <code>{l('_italic_')}</code>{' '}
        {l('and')} <code>{l('__bold__')}</code> {l('also work. Combine both with')}{' '}
        <code>{l('***important***')}</code>.
      </p>
      <p>
        {l('Place')} <code>&gt; </code> {l('before a quote. A line containing')} <code>---</code>{' '}
        {l(
          'after a blank line creates a divider. Wrap code in single backticks or enclose a block between two lines of three backticks each. HTML appears as plain text.',
        )}
      </p>
      <h2>{l('Lists and tables')}</h2>
      <p>
        {l('You can also use these list markers')} <code>*</code> {l('and')} <code>+</code>
        {l(
          '. Indent nested items with Tab. The second row separates the header from the table body. Colons set left, center or right alignment. Type',
        )}{' '}
        <code>\|</code> {l('for a vertical bar in a cell.')}
      </p>
      <pre>{l('| Day | Plan | Duration |\n| :--- | :---: | ---: |\n| Mon | Read | 30 min |')}</pre>
      <h2>{l('Links and images')}</h2>
      <p>
        {l('Enter')} <code>{l('[Example](https://example.org)')}</code>{' '}
        {l('for a web link. HTTP and HTTPS addresses are clickable. Type')} <code>[[</code>{' '}
        {l('to select a note. Its ID stays valid when renamed. External images are never loaded.')}
      </p>
      <p>
        {l(
          'Use the image icon or drag a JPEG or PNG into the note. In reading view, images go at the end. The app sets proportional dimensions up to 900 pixels per side. Keep the generated ID and edit the size after the closing parenthesis if needed. Values range from 1 to 4096 pixels and only affect display. Images scale down on narrow screens.',
        )}
      </p>
      <pre>
        {l(
          '![Lake](diary-image:…){width=320}\n![Forest](diary-image:…){height=180}\n![River](diary-image:…){width=320 height=180}',
        )}
      </pre>
      <p>
        {l(
          'If you specify both dimensions, the whole image fits inside the frame and keeps its proportions. Other Markdown apps may display the dimensions as text.',
        )}
      </p>
      <h2>{l('Tools and shortcuts')}</h2>
      <EditorTopics expanded />
    </main>
  );
}

function EditorTopics({ expanded = false }: { expanded?: boolean }) {
  return (
    <>
      <Topic expanded={expanded} icon={CalendarDays} title={l('Dates and weekdays')}>
        <p>
          {l('Type')} <code>{l('Monday')}</code>, <code>{l('Mon,')}</code> {l('or')}{' '}
          <code>{l('Monday, 21.')}</code> {l('and accept the suggestion with')} <kbd>Tab</kbd>{' '}
          {l(
            'or tap it. Use the up and down arrows to change suggestions. Accepted dates link to the corresponding diary day. Esc closes the list. Down opens it again at the same date.',
          )}
        </p>
        <p>
          {l(
            'Select a date to use it when linking. Click the calendar icon and choose “Link to diary” for a date or range. In reading view, the link opens the day. Choose any link text, for example',
          )}{' '}
          <code>{l('[Trip](diary-day:2026-12-24)')}</code>.
        </p>
        <p>
          {l(
            'In lists and table columns, suggestions use the next matching weekday after the preceding date. After the 20th, you can simply type',
          )}{' '}
          <code>21.</code>
        </p>
        <p>
          {l('For')} <code>24.12.</code>{' '}
          {l(
            'the year appears after the second dot. Lists and tables follow the previous date’s format. Esc closes suggestions.',
          )}
        </p>
        <p>
          {l('In running text, typing')} <code>{l('Friday')}</code>{' '}
          {l('shows last Friday first and next Friday below it. Other suggestions include')}{' '}
          <code>{l('today')}</code>, <code>{l('yesterday')}</code>, <code>{l('tomorrow')}</code>{' '}
          {l('and')} <code>{l('day after tomorrow')}</code> {l('as well.')}
        </p>
      </Topic>
      <Topic expanded={expanded} icon={CalendarDays} title={l('Copy weekly plans')}>
        <p>
          {l(
            'Select lines with at least two ascending dates and choose “Copy date range”. The copy appears below the original. After pasting, use “Adjust pasted dates”.',
          )}
        </p>
        <p>
          {l(
            '“Same weekdays” repeats Mon/Wed/Fri next week. “Continue daily” gives Sat/Sun/Mon. A custom start date keeps the intervals.',
          )}
        </p>
        <p>
          {l(
            'Put dates at the start of a line, after a list marker or in the same table column. Examples include',
          )}{' '}
          <code>{l('MON 21.12.')}</code>, <code>{l('Tuesday, 22.12.2026')}</code> {l('and')}{' '}
          <code>2026-12-23</code>
          {l('. If you omit the year, check the suggested year.')}
        </p>
      </Topic>
      <Topic expanded={expanded} icon={Table2} title={l('Tables and date ranges')}>
        <p>
          {l(
            'In Visual mode, select a cell directly. In reading view, choose “Edit table”. Tab and Shift + Tab move between cells. New rows appear below and columns to the right. Alignment applies to the whole column. Below a date, you can insert the next day.',
          )}
        </p>
        <p>
          {l(
            'Changes save automatically. Press Esc or click outside to leave the table. The trash icon deletes the entire table after confirmation. You can undo deletion in the editor. Select text in a simple cell or place the cursor inside a link. The link icon or Ctrl/⌘ + K opens the link dialog. Bold, italic, strikethrough and inline code apply to the selection. Lists and quotes apply to the whole cell.',
          )}
        </p>
        <p>
          {l(
            'Click the calendar icon and choose “Date range”. The new table includes one row per day including both endpoints, up to 366 days.',
          )}
        </p>
        <p>
          {l(
            'Place the cursor in an empty cell and choose “Fill column” to extend a table. Existing contents stay intact. Missing rows are added.',
          )}
        </p>
        <p>
          {l('In tables starting with')} <code>|</code>{' '}
          {l('use Tab for the next cell and Shift + Tab for the previous one.')}
        </p>
      </Topic>
      <Topic expanded={expanded} icon={ListChecks} title={l('Lists and indentation')}>
        <p>
          {l('Start with')} <code>- </code>, <code>1. </code> {l('or')} <code>- [ ] </code>{' '}
          {l('and a space. Enter continues the list. On an empty item, it moves up a level.')}
        </p>
        <p>
          {l(
            'Tab inserts a tab at the cursor. In editor settings, you can choose to indent the whole line instead. Tab indents selected lines and empty items. Shift + Tab outdents them. After Mon, Wed and Fri, the list suggests Mon again. Tab accepts an open suggestion. Use “Indent” for a nested list in that case.',
          )}
        </p>
        <p>{l('Press Esc then Tab to leave the editor.')}</p>
      </Topic>
      <Topic expanded={expanded} icon={Link2} title={l('Note links and Markdown')}>
        <p>
          {l(
            'Select at least three lines and choose “Move selection”. Append to an existing note or enter a new title. “Leave a link to the destination note” replaces the selection with a link. Text only moves when you save. Cancel preserves the text and selection.',
          )}
        </p>
        <p>
          {l('Type')} <code>{l('[[yesterday')}</code> {l('or')} <code>[[21.12.</code>{' '}
          {l('(current year) and choose the diary suggestion. The destination stays fixed.')}
        </p>
        <p>
          {l('Type')} <code>[[</code>{' '}
          {l(
            'and a title. Select a note or create one. To update link text, place the cursor inside the link and click the link icon.',
          )}
        </p>
        <p>
          <code>{l('## Title')}</code> {l('creates a heading.')} <code>{l('**bold**')}</code>{' '}
          {l('and')} <code>{l('*italic*')}</code> {l('also work with Ctrl/⌘ + B and Ctrl/⌘ + I.')}
        </p>
        <p>{l('Ctrl/⌘ + Z undoes changes even after switching to reading view.')}</p>
      </Topic>
      <Topic expanded={expanded} icon={ImagePlus} title={l('Images and export')}>
        <p>
          {l(
            'Choose a JPEG or PNG with the image icon or drag it into the editor. Replace “Image” in brackets with your description.',
          )}
        </p>
        <p>
          {l('Change the automatic size after')} <code>)</code> {l('for example to')}{' '}
          <code>{'{width=320}'}</code>, <code>{'{height=180}'}</code> {l('or')}{' '}
          <code>{'{width=320 height=180}'}</code>
          {l('. The image keeps its proportions.')}
        </p>
        <p>
          {l(
            'Markdown exports contain plain text and image references. For images and notes together, use the encrypted backup under “Backup”.',
          )}
        </p>
      </Topic>
    </>
  );
}
