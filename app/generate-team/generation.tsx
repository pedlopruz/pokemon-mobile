import { useEffect, useState, useRef  } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { generateTeamTxt, generateTeamByGenerationAnMegaEvolution} from "../../logic/team-generator";
import { Pokemon } from "../../logic/pokedex";
const generationColors: Record<number, string> = {
  1: "#EF4444",
  2: "#3B82F6",
  3: "#22C55E",
  4: "#FBBF24",
  5: "#A855F7",
  6: "#EC4899",
  7: "#F97316",
  8: "#06B6D4",
  9: "#D1D5DB",
};

const availableGenerations = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function GenerateGenerationTeamScreen() {
  const [selectedGens, setSelectedGens] = useState<number[]>([1]);
  const [team, setTeam] = useState<Pokemon[]>([]);
  const [isMega, setIsMega] = useState(false);
  const [loading, setLoading] = useState(false);
  const [buildPages, setBuildPages] = useState<Record<number, number>>({});
  const [selectedBuilds, setSelectedBuilds] = useState<Record<number, number>>({});
  const BUILDS_PER_PAGE = 1;

  /* 🔥 Animación Mega Toggle */
  const megaAnim = useRef(new Animated.Value(isMega ? 1 : 0)).current;

  useEffect(() => {
    fetchTeam(selectedGens);
  }, []);

  const fetchTeam = async (gens: number[]) => {
    if (!gens.length) return;
    try {
      setLoading(true);
      const data = await generateTeamByGenerationAnMegaEvolution(gens, isMega);

      setTeam(data);

      const pages: Record<number, number> = {};
      const selections: Record<number, number> = {};
      data.forEach((p) => {
        pages[p.id] = 1;
        if (p.builds?.length) selections[p.id] = p.builds[0].id;
      });
      setBuildPages(pages);
      setSelectedBuilds(selections);
    } catch (error) {
      console.error("Error generando equipo por generación:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleGeneration = (gen: number) => {
    setSelectedGens((prev) =>
      prev.includes(gen)
        ? prev.filter((g) => g !== gen)
        : [...prev, gen].sort((a, b) => a - b)
    );
  };

  const handleGenerate = () => {
    fetchTeam(selectedGens);
  };

  const changeBuildPage = (pokemonId: number, delta: number, totalPages: number) => {
    setBuildPages((prev) => ({
      ...prev,
      [pokemonId]: Math.min(Math.max(1, (prev[pokemonId] || 1) + delta), totalPages),
    }));
  };

  const selectBuild = (pokemonId: number, buildId: number) => {
    setSelectedBuilds((prev) => ({ ...prev, [pokemonId]: buildId }));
  };

  const downloadTxt = async () => {
    try {
      const txtContent = await generateTeamTxt(team);

      const fileUri = `${FileSystem.documentDirectory}team.txt`;
      await FileSystem.writeAsStringAsync(fileUri, txtContent, { encoding: "utf8" });

      await Sharing.shareAsync(fileUri);
    } catch (err) {
      console.error("Error generando o compartiendo el TXT:", err);
    }
  };

  /* 🎨 Interpolaciones animadas */
  const toggleMega = () => {
  const newValue = isMega ? 0 : 1;
  setIsMega(!isMega);
  Animated.timing(megaAnim, {
    toValue: newValue,
    duration: 250,
    useNativeDriver: false,
  }).start();
};

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FFF" />
        <Text style={styles.loading}>Generando equipo por generación...</Text>
      </View>
    );

  return (
    <ScrollView style={styles.container}>
      {/* Selector de generaciones */}
      <View style={styles.genContainer}>
        <Text style={styles.label}>Generaciones:</Text>
        {availableGenerations.map((gen) => (
          <TouchableOpacity
            key={gen}
            onPress={() => toggleGeneration(gen)}
            style={[
              styles.genBtn,
              selectedGens.includes(gen)
                ? { backgroundColor: generationColors[gen] }
                : { backgroundColor: "#E5E7EB" },
            ]}
          >
            <Text style={{ color: selectedGens.includes(gen) ? "#FFF" : "#000", fontWeight: "bold" }}>
              Gen {gen}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 🔥 Toggle Mega Evolución */}
      <View style={styles.megaContainer}>
        <Text style={styles.megaLabel}>Mega Evolución</Text>

        <TouchableOpacity onPress={toggleMega} activeOpacity={0.9}>
          <Animated.View
            style={[
              styles.megaToggle,
              { backgroundColor: megaAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["#E5E7EB", "#22C55E"],
              }) }
            ]}
          >
            <Animated.View
              style={[
                styles.megaKnob,
                {
                  transform: [
                    {
                      translateX: megaAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [2, 34], // mueve el knob correctamente
                      }),
                    },
                  ],
                },
              ]}
            />
          </Animated.View>
        </TouchableOpacity>

        <Text style={styles.megaStatus}>{isMega ? "Activada" : "Desactivada"}</Text>
      </View>

      <TouchableOpacity style={styles.generateBtnBig} onPress={handleGenerate}>
        <Text style={styles.generateText}>Generar Equipo</Text>
      </TouchableOpacity>


      {/* Botón descarga */}
      {team.length > 0 && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>
      )}

      {/* Lista de Pokémon */}
      {team.map((pokemon) => {
        const totalBuildPages = Math.ceil((pokemon.builds?.length || 0) / BUILDS_PER_PAGE);
        const page = buildPages[pokemon.id] || 1;
        const start = (page - 1) * BUILDS_PER_PAGE;
        const currentBuilds = pokemon.builds?.slice(start, start + BUILDS_PER_PAGE) || [];

        return (
          <View key={pokemon.id} style={styles.card}>
            <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
            <Text style={styles.name}>{pokemon.name}</Text>
            <Text style={styles.number}>#{pokemon.pokedexNumber}</Text>
            <Text>Generación: {pokemon.generation}</Text>
            <Text>Legendario: {pokemon.isLegendary ? "Sí" : "No"}</Text>

            {currentBuilds.map((build) => (
              <TouchableOpacity
                key={build.id}
                style={[styles.buildCard, selectedBuilds[pokemon.id] === build.id && styles.buildSelected]}
                onPress={() => selectBuild(pokemon.id, build.id)}
              >
                <Text>{build.buildText}</Text>
              </TouchableOpacity>
            ))}

            {/* Paginación builds */}
            {pokemon.builds && pokemon.builds.length > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  disabled={page === 1}
                  onPress={() => changeBuildPage(pokemon.id, -1, totalBuildPages)}
                >
                  <Text style={styles.pageBtn}>Anterior</Text>
                </TouchableOpacity>
                <Text>{page}/{totalBuildPages}</Text>
                <TouchableOpacity
                  disabled={page === totalBuildPages}
                  onPress={() => changeBuildPage(pokemon.id, 1, totalBuildPages)}
                >
                  <Text style={styles.pageBtn}>Siguiente</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}

      {/* Botón final de descarga */}
      {team.length > 0 && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadTxt}>
          <Text style={styles.downloadText}>Descargar TXT del equipo</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#7F1D1D", padding: 12 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  loading: { color: "#FFF", marginTop: 12, fontSize: 16 },

  genContainer: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginBottom: 12 },
  label: { color: "#FFF", fontWeight: "bold", marginRight: 6 },
  genBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, margin: 2 },
  generateBtn: { backgroundColor: "#000", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, marginLeft: 6 },
  generateText: { color: "#FFF", fontWeight: "bold" },

  megaContainer: {
    backgroundColor: "#991B1B",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginVertical: 12,
  },
  megaLabel: { color: "#FFF", fontWeight: "bold", marginBottom: 8 },
  megaToggle: {
    width: 64,
    height: 32,
    borderRadius: 20,
    padding: 2,
    justifyContent: "center",
  },
  megaKnob: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFF",
  },
  megaStatus: { color: "#FFF", marginTop: 6 },

  generateBtnBig: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 14,
    marginVertical: 12,
  },

  card: {
    backgroundColor: "#EF4444",
    borderRadius: 20,
    padding: 12,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#000",
    alignItems: "center",
  },
  sprite: { width: 100, height: 100 },
  name: { fontSize: 22, fontWeight: "bold", color: "#FFF", textTransform: "capitalize" },
  number: { color: "#FFF" },

  buildCard: { backgroundColor: "#F3F4F6", borderRadius: 10, padding: 8, marginTop: 8, width: "100%" },
  buildSelected: { borderWidth: 2, borderColor: "#000" },

  pagination: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 8 },
  pageBtn: { fontWeight: "bold", color: "#FFF" },

  downloadBtn: { backgroundColor: "#000", padding: 14, borderRadius: 12, marginVertical: 24 },
  downloadText: { color: "#FFF", textAlign: "center", fontSize: 16 },
});
