export interface StylesTable {
  borderColor?: string;
  borderWidth?: number;
  textColor?: string;
  padding?: number;
  columnWidth?: number | 'auto';
  columnWidthsByHeader?: Record<string, number>;
  headerBackgroundColor?: string;
  headerHeight?: number;
  headerFontSize?: number;
  headerMaxLines?: number;
  headerActiveSortColor?: string;
  headerNotActiveSortColor?: string;
  rowBackgroundColor?: string;
  rowAltBackgroundColor?: string;
  rowFontSize?: number;
  activeRowBackgroundColor?: string;
  activeCellBackgroundColor?: string;
}

export interface OrderedTableData {
  headers: string[];
  rows: string[][];
}

export interface TableCell {
  isActive: boolean;
  columnIndex: number;
  rowIndex: number;
}

export interface CellCallbackData {
  rowData: any[];
  cellInfo: TableCell;
  cellData: any;
}

export type ToggleState = 0 | 1 | 2;
