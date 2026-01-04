import { View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PokedexLayout({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.pokedexBody}>
        {/* CABECERA */}
        <View style={styles.pokedexHeader}>
          <View style={styles.bigLight} />
          <View style={styles.smallLights}>
            <View style={[styles.smallLight, { backgroundColor: "#EF4444" }]} />
            <View style={[styles.smallLight, { backgroundColor: "#FACC15" }]} />
            <View style={[styles.smallLight, { backgroundColor: "#22C55E" }]} />
          </View>
        </View>

        {/* PANTALLA */}
        <View style={styles.pokedexScreen}>{children}</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#7F1D1D" },

  pokedexBody: {
    flex: 1,
    backgroundColor: "#B91C1C",
    padding: 12,
  },

  pokedexHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  bigLight: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#38BDF8",
    borderWidth: 4,
    borderColor: "#E0F2FE",
  },

  smallLights: {
    flexDirection: "row",
    marginLeft: 12,
    gap: 8,
  },

  smallLight: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },

  pokedexScreen: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 12,
    elevation: 6,
  },
});