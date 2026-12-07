import { StyleSheet, Platform } from "react-native";
import { colors } from "@knitto/styles";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors["white-60"],
  },
  contentContainer: {
    padding: 16,
  },
  mainContentContainer: {
    padding: 16,
  },
  title: {
    fontWeight: "600",
    marginBottom: 12,
  },
  groupContainer: {
    gap: 16,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  codeContainer: {
    backgroundColor: colors["greyish-semi-dark-50"],
    padding: 16,
  },
  codeText: {
    color: colors["black-100"],
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
});
