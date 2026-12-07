import React, {
  memo,
  useMemo,
  useCallback,
  useState,
  useEffect,
  useDeferredValue,
  useRef,
} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import RowTable from './row-table';
import HeaderTable from './header-table';
import {FlashList} from '@shopify/flash-list';
import type {
  CellCallbackData,
  StylesTable,
  TableCell,
  ToggleState,
} from './types';

interface ITable {
  data: string[][];
  headers: string[];
  stylesTable?: StylesTable;
  enableHorizontalScroll?: boolean;
  enableSortButton?: boolean;
  defaultActiveCell?: DefaultActiveCell;
  onCellPress?: (data: CellCallbackData | null) => void;
  onCellLongPress?: (data: any) => void;
  onEndReach?: () => void;
  onHeaderSortChange?: (header: string, state: ToggleState) => void;
}

interface DefaultActiveCell {
  rowIndex: number;
  columnIndex: number;
}

const defaultStylesTable: Required<StylesTable> = {
  borderColor: '#ccc',
  borderWidth: 1,
  textColor: '#000',
  padding: 10,
  columnWidth: 104,
  columnWidthsByHeader: {},
  headerBackgroundColor: '#f0f0f0',
  headerHeight: 40,
  headerFontSize: 12,
  headerMaxLines: 1,
  headerActiveSortColor: '#4286ED',
  headerNotActiveSortColor: '#a9bdda',
  rowFontSize: 12,
  rowBackgroundColor: '#fff',
  rowAltBackgroundColor: '#f9f9f9',
  activeRowBackgroundColor: '#E3F2FD',
  activeCellBackgroundColor: '#4286ED',
};

const Table = ({
  data = [],
  headers = [],
  stylesTable = {},
  enableHorizontalScroll = false,
  enableSortButton = false,
  defaultActiveCell,
  onCellPress,
  onCellLongPress,
  onEndReach,
  onHeaderSortChange,
}: ITable) => {
  const [activeCell, setActiveCell] = useState<TableCell | null>(() => {
    if (defaultActiveCell && data.length > 0) {
      return {
        isActive: true,
        rowIndex: defaultActiveCell.rowIndex,
        columnIndex: defaultActiveCell.columnIndex,
      };
    }
    return null;
  });
  const isInitialMount = useRef(true);

  const deferredActiveCell = useDeferredValue(activeCell);

  useEffect(() => {
    if (isInitialMount.current && defaultActiveCell && data.length > 0) {
      isInitialMount.current = false;

      setActiveCell({
        isActive: true,
        rowIndex: defaultActiveCell.rowIndex,
        columnIndex: defaultActiveCell.columnIndex,
      });

      if (onCellPress) {
        const rowData = data[defaultActiveCell.rowIndex];
        onCellPress({
          rowData,
          cellInfo: {
            isActive: true,
            rowIndex: defaultActiveCell.rowIndex,
            columnIndex: defaultActiveCell.columnIndex,
          },
          cellData: rowData,
        });
      }
    }
  }, [data, defaultActiveCell, headers, onCellPress]);

  const handleCellPress = useCallback(
    (rowData: any[], cellInfo: TableCell, cellData: any) => {
      setActiveCell(prev => {
        const isClickingSameCell =
          prev?.rowIndex === cellInfo.rowIndex &&
          prev?.columnIndex === cellInfo.columnIndex;

        if (isClickingSameCell) {
          onCellPress?.(null);
          return null;
        } else {
          onCellPress?.({
            rowData,
            cellInfo,
            cellData,
          });
          return cellInfo;
        }
      });
    },
    [onCellPress],
  );

  const handleCellLongPress = useCallback(
    (rowData: any[], cellInfo: TableCell, cellData: any) => {
      onCellLongPress?.({
        rowData,
        cellInfo,
        cellData,
      });
    },
    [onCellLongPress],
  );

  const mergedStylesTable = useMemo(
    () => ({
      ...defaultStylesTable,
      columnWidth: enableHorizontalScroll
        ? defaultStylesTable.columnWidth
        : 'auto',
      ...stylesTable,
    }),
    [stylesTable, enableHorizontalScroll],
  );

  const keyExtractor = useCallback(
    (_: any[], index: number) => index.toString(),
    [],
  );

  const renderItem = useCallback(
    ({item, index}: {item: any[]; index: number}) => (
      <RowTable
        values={item}
        rawData={item}
        index={index}
        headers={headers}
        stylesTable={mergedStylesTable}
        activeCell={deferredActiveCell}
        onCellPress={handleCellPress}
        onCellLongPress={handleCellLongPress}
      />
    ),
    [
      headers,
      mergedStylesTable,
      deferredActiveCell,
      handleCellPress,
      handleCellLongPress,
    ],
  );

  const content = useMemo(
    () => (
      <View style={[styles.table, !enableHorizontalScroll && styles.fullFlex]}>
        <HeaderTable
          headers={headers}
          stylesTable={mergedStylesTable}
          enableSortButton={enableSortButton}
          onSortChange={onHeaderSortChange}
        />
        <FlashList
          data={data}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          extraData={deferredActiveCell}
          onEndReachedThreshold={0.1}
          onEndReached={onEndReach}
        />
      </View>
    ),
    [
      data,
      headers,
      mergedStylesTable,
      deferredActiveCell,
      renderItem,
      keyExtractor,
      enableHorizontalScroll,
      enableSortButton,
      onEndReach,
      onHeaderSortChange,
    ],
  );

  return enableHorizontalScroll ? (
    <ScrollView horizontal>{content}</ScrollView>
  ) : (
    content
  );
};

const styles = StyleSheet.create({
  table: {
    flexDirection: 'column',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  fullFlex: {
    flex: 1,
  },
});

export default memo(Table) as typeof Table;
