declare module '@susisu/mte-kernel' {
  export class Point {
    constructor(row: number, column: number);
    row: number;
    column: number;
  }
  interface TextEditor {
    getCursorPosition(): Point;
    setCursorPosition(pos: Point): void;
    setSelectionRange(range: { start: Point; end: Point }): void;
    getLastRow(): number;
    acceptsTableEdit(row: number): boolean;
    getLine(row: number): string;
    insertLine(row: number, line: string): void;
    deleteLine(row: number): void;
    replaceLines(start: number, end: number, lines: string[]): void;
    transact(fn: () => void): void;
  }
  export function options(config: object): object;
  export class TableEditor {
    constructor(editor: TextEditor);
    format(config: object): void;
    nextCell(config: object): void;
    previousCell(config: object): void;
    nextRow(config: object): void;
    insertRow(config: object): void;
    insertColumn(config: object): void;
  }
}
