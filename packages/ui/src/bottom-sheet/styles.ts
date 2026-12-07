import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "black",
  },
  bottomSheetContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  bottomSheet: {
    borderTopLeftRadius: 24, // Rounded full
    borderTopRightRadius: 24, // Rounded full
    overflow: "hidden",
  },
  indicatorZone: {
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
  },
  indicator: {
    width: 24,
    height: 2,
    borderRadius: 999, // Rounded full
  },
  contentZone: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
