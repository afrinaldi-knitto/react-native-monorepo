import {calculateDynamicTextHeight} from '@knitto/utils/calculate-row-height';
import React, {memo, useMemo} from 'react';
import {Text, View} from 'react-native';
import type {StylesTable, TableCell} from './types';

interface IRowTable {
  values: any[];
  rawData: any[];
  index: number;
  headers: string[];
  stylesTable: Required<StylesTable>;
  activeCell: TableCell | null;
  onCellPress: (rawData: any[], cell: TableCell, cellValue: any) => void;
  onCellLongPress: (rawData: any[], cell: TableCell, cellValue: any) => void;
}

const RowTable = ({
  values,
  rawData,
  index,
  headers,
  stylesTable,
  activeCell,
  onCellPress,
  onCellLongPress,
}: IRowTable) => {
  const {
    borderColor,
    borderWidth,
    textColor,
    rowBackgroundColor,
    rowAltBackgroundColor,
    activeRowBackgroundColor,
    activeCellBackgroundColor,
    columnWidth,
    columnWidthsByHeader,
    padding,
    rowFontSize,
  } = stylesTable;

  const rowHeight = useMemo(() => {
    return Math.max(
      ...values.map((value, idx) => {
        const cellValue = value?.toString() || '';
        const cellWidth = columnWidthsByHeader[headers[idx]] || columnWidth;

        return calculateDynamicTextHeight(
          cellValue,
          cellWidth,
          rowFontSize,
          padding,
        );
      }),
    );
  }, [
    values,
    headers,
    columnWidthsByHeader,
    columnWidth,
    rowFontSize,
    padding,
  ]);

  const getCellWidth = (header: string) => {
    if (columnWidthsByHeader && columnWidthsByHeader[header] !== undefined) {
      return columnWidthsByHeader[header];
    }
    return columnWidth;
  };

  const isRowActive = activeCell?.rowIndex === index;

  return (
    <View
      style={{
        flexDirection: 'row',
        height: rowHeight,
        backgroundColor: isRowActive
          ? activeRowBackgroundColor
          : index % 2 === 0
          ? rowBackgroundColor
          : rowAltBackgroundColor,
      }}>
      {values.map((value, colIndex) => {
        const isCellActive =
          activeCell?.rowIndex === index &&
          activeCell?.columnIndex === colIndex;

        return (
          <Text
            key={`${colIndex}`}
            onPress={() =>
              onCellPress(
                rawData,
                {
                  isActive: true,
                  columnIndex: colIndex,
                  rowIndex: index,
                },
                value,
              )
            }
            onLongPress={() =>
              onCellLongPress(
                rawData,
                {
                  isActive: true,
                  columnIndex: colIndex,
                  rowIndex: index,
                },
                value,
              )
            }
            style={[
              getCellWidth(headers[colIndex]) === 'auto'
                ? {flex: 1}
                : {width: getCellWidth(headers[colIndex])},
              {
                borderColor,
                borderWidth,
                color: isCellActive ? '#fff' : textColor,
                padding,
                fontSize: rowFontSize,
                textAlign: 'center',
                textAlignVertical: 'center',
                height: '100%',
                backgroundColor: isCellActive
                  ? activeCellBackgroundColor
                  : undefined,
              },
            ]}>
            {value}
          </Text>
        );
      })}
    </View>
  );
};

const areEqual = (prevProps: IRowTable, nextProps: IRowTable) => {
  if (
    prevProps.rawData !== nextProps.rawData ||
    prevProps.index !== nextProps.index
  ) {
    return false;
  }

  const prevActive = prevProps.activeCell;
  const nextActive = nextProps.activeCell;

  if (prevActive === nextActive) {
    return true;
  }

  const isPrevActiveRow = prevActive?.rowIndex === prevProps.index;
  const isNextActiveRow = nextActive?.rowIndex === nextProps.index;

  return !(isPrevActiveRow || isNextActiveRow);
};

export default memo(RowTable, areEqual) as typeof RowTable;
