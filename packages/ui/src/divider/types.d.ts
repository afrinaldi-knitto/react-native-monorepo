import type { ViewStyle, ViewProps, TextStyle } from "react-native";

export type DividerOrientation = "horizontal" | "vertical";
export type DividerSize = "thin" | "medium" | "thick";

export type DividerColor =
  | "knitto-blue-100"
  | "knitto-blue-80"
  | "knitto-blue-60"
  | "knitto-blue-40"
  | "knitto-blue-20"
  | "navy-100"
  | "navy-80"
  | "navy-60"
  | "navy-40"
  | "navy-20"
  | "steel-blue-100"
  | "steel-blue-80"
  | "steel-blue-60"
  | "steel-blue-40"
  | "steel-blue-20"
  | "burnt-orange-100"
  | "burnt-orange-80"
  | "burnt-orange-60"
  | "burnt-orange-40"
  | "burnt-orange-20"
  | "greyish-down"
  | "greyish-semi-dark"
  | "greyish-semi-dark-50"
  | "greyish-semi-white"
  | "greyish-bright-white"
  | "black-100"
  | "black-80"
  | "black-60"
  | "black-40"
  | "black-20"
  | "white-100"
  | "white-80"
  | "white-60"
  | "white-40"
  | "white-20";

export type DividerLabelPosition =
  | "left"
  | "center"
  | "right"
  | "top"
  | "bottom";

export interface DividerProps extends Omit<ViewProps, "style"> {
  /**
   * Orientasi divider
   * @default "horizontal"
   */
  orientation?: DividerOrientation;

  /**
   * Ukuran ketebalan divider
   * @default "thin"
   */
  size?: DividerSize;

  /**
   * Warna divider (bisa custom string warna)
   * @default colors['greyish-semi-dark']
   */
  color?: string;

  /**
   * Panjang divider (untuk horizontal = width, untuk vertical = height)
   * @default "100%"
   */
  length?: string | number;

  /**
   * Margin di semua sisi
   */
  margin?: number;

  /**
   * Margin horizontal (left dan right)
   */
  marginHorizontal?: number;

  /**
   * Margin vertical (top dan bottom)
   */
  marginVertical?: number;

  /**
   * Margin top
   */
  marginTop?: number;

  /**
   * Margin bottom
   */
  marginBottom?: number;

  /**
   * Margin left
   */
  marginLeft?: number;

  /**
   * Margin right
   */
  marginRight?: number;

  /**
   * Style custom untuk divider
   */
  style?: ViewStyle;

  /**
   * Label text yang akan ditampilkan di tengah divider
   */
  label?: string;

  /**
   * Style untuk label text
   */
  labelStyle?: TextStyle;

  /**
   * Posisi label pada divider
   * @default "center"
   */
  labelPosition?: DividerLabelPosition;

  /**
   * Tipe divider: "line" atau "dashed"
   * @default "line"
   */
  type?: "line" | "dashed";

  /**
   * Panjang setiap dash ketika type="dashed"
   * @default 8
   */
  dashLength?: number;

  /**
   * Jarak antar dash ketika type="dashed"
   * @default 4
   */
  dashSpacing?: number;
}
