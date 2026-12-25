import { StyleSheet } from 'react-native';

export const recipeEditorStyles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 80,
    gap: 16,
  },
  // Floats while a step is dragged, so it needs a real shadow.
  ghost: {
    position: 'absolute',
    top: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    height: 44,
    borderRadius: 22,
    boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.28)',
    elevation: 8,
  },
});
