import { Pokemon } from "./pokedex";
import pokedexData from "../data/pokemon.json";
import * as Clipboard from 'expo-clipboard';
const pokedex: Pokemon[] = pokedexData as Pokemon[];

export interface TeamTypeAnalysis {
  type: string;
  weak: number;
  resist: number;
  immune: number;
}

export interface TeamStatsAnalysis {
  offense: number;
  defense: number;
  physical: number;
  special: number;
  speedAvg: number;
  teamStyle: "ofensivo" | "defensivo" | "balanceado";
  speedProfile: "rápido" | "lento" | "medio";
  recommendations: string[];
}


export const generateRandomTeam = (TEAMSIZE: number): Pokemon[] => {
  const candidates = pokedex.filter((p) => p.builds && p.builds.length > 0);
  if (candidates.length < TEAMSIZE) throw new Error("No hay suficientes Pokémon con builds para generar un equipo");

  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();

  while (selectedIndexes.size < TEAMSIZE) {
    const index = Math.floor(Math.random() * candidates.length);
    selectedIndexes.add(index);
  }

  selectedIndexes.forEach((i) => team.push(candidates[i]));
  return team;
};

export const generateRandomTeamwithMegaEvolution = (
  megaEvolution: boolean,
  TEAMSIZE: number
): Pokemon[] => {
  const candidates = pokedex.filter(
    (p) => p.builds && !p.isMega && p.builds.length > 0
  );

  if (candidates.length < TEAMSIZE)
    throw new Error("No hay suficientes Pokémon con builds para generar un equipo");

  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();

  // Selección Mega
  if (megaEvolution) {
    const megaCandidates = pokedex.filter((p) => p.isMega);
    if (megaCandidates.length === 0)
      throw new Error(
        "No hay suficientes Pokémon Mega para generar un equipo con Mega Evolución"
      );

    const mega = megaCandidates[Math.floor(Math.random() * megaCandidates.length)];
    team.push(clonePokemon(mega)); // clon profundo
  }

  // Selección normal
  while (team.length < TEAMSIZE) {
    const index = Math.floor(Math.random() * candidates.length);
    if (!selectedIndexes.has(index)) {
      selectedIndexes.add(index);
      team.push(clonePokemon(candidates[index])); // clon profundo
    }
  }

  return team;
};

// Clonado profundo de un Pokémon
const clonePokemon = (p: Pokemon): Pokemon => ({
  id: p.id,
  pokedexNumber: p.pokedexNumber,
  name: p.name,
  types: [...p.types],
  generation: p.generation,
  isLegendary: p.isLegendary,
  isMega: p.isMega,
  spriteUrl: p.spriteUrl,
  hp: p.hp,
  attack: p.attack,
  defense: p.defense,
  specialAttack: p.specialAttack,
  specialDefense: p.specialDefense,
  speed: p.speed,
  typeEffectiveness: { ...p.typeEffectiveness },
  builds: p.builds ? p.builds.map((b) => ({ ...b })) : [],
});

export const generateTeamNumberLegendaryAndMegaEvolution = (
  legendaryCount: number,
  TEAMSIZE: number,
  allowMega: boolean
): Pokemon[] => {
  if (legendaryCount < 1 || legendaryCount > 6) {
    throw new Error("El número de legendarios debe estar entre 1 y 6");
  }

  if (TEAMSIZE < legendaryCount) {
    throw new Error(
      `TEAMSIZE debe ser al menos igual al número de legendarios (${legendaryCount})`
    );
  }

  const legendaryMegaPool = pokedex.filter(
    p => p.isLegendary && p.isMega && p.builds?.length
  );

  const legendaryNormalPool = pokedex.filter(
    p => p.isLegendary && !p.isMega && p.builds?.length
  );

  const normalPool = pokedex.filter(
    p => !p.isLegendary && !p.isMega && p.builds?.length
  );

  const pickRandom = (pool: Pokemon[], count: number): Pokemon[] => {
    const indices = new Set<number>();
    while (indices.size < count) {
      indices.add(Math.floor(Math.random() * pool.length));
    }
    return [...indices].map(i => ({
      ...pool[i],
      isMega: false
    }));
  };

  let team: Pokemon[] = [];

  // ===============================
  // 🟠 CASO: Mega activado
  // ===============================
  if (allowMega) {
    if (legendaryMegaPool.length === 0) {
      throw new Error("No hay legendarios Mega disponibles");
    }

    // 1️⃣ Elegimos SIEMPRE 1 Mega legendario
    const megaLegendary = pickRandom(legendaryMegaPool, 1)[0];
    megaLegendary.isMega = true;

    if (megaLegendary.builds?.length) {
      (megaLegendary as any).selectedBuildId =
        megaLegendary.builds[0].id;
    }

    team.push(megaLegendary);

    // 2️⃣ Legendarios normales = legendaryCount - 1
    const remainingLegendaryCount = legendaryCount - 1;

    if (remainingLegendaryCount > 0) {
      const normalLegendaries = pickRandom(
        legendaryNormalPool,
        remainingLegendaryCount
      );
      team.push(...normalLegendaries);
    }
  }
  // ===============================
  // 🟠 CASO: Sin Mega
  // ===============================
  else {
    const normalLegendaries = pickRandom(
      legendaryNormalPool,
      legendaryCount
    );
    team.push(...normalLegendaries);
  }

  // ===============================
  // 🟢 Pokémon normales
  // ===============================
  const remainingSlots = TEAMSIZE - team.length;

  const normalTeam = pickRandom(
    normalPool,
    remainingSlots
  );

  return [...team, ...normalTeam];
};




export const generateTeamGenerationNumbers = (generations: number[], TEAMSIZE: number): Pokemon[] => {
  const candidates = pokedex.filter((p) => generations.includes(p.generation) && p.builds && p.builds.length > 0);
  if (candidates.length < TEAMSIZE) throw new Error(`No hay suficientes Pokémon en las generaciones especificadas`);

  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();
  while (selectedIndexes.size < TEAMSIZE) {
    const i = Math.floor(Math.random() * candidates.length);
    selectedIndexes.add(i);
  }
  selectedIndexes.forEach((i) => team.push(candidates[i]));
  return team;
};

export const generateTeamByGenerationAnMegaEvolution = (generations: number[], megaEvolution: boolean, TEAMSIZE: number): Pokemon[] => {
  const candidates = pokedex.filter((p) => generations.includes(p.generation) && !p.isMega && p.builds && p.builds.length > 0);
  if (candidates.length < TEAMSIZE) throw new Error(`No hay suficientes Pokémon en las generaciones especificadas`);
  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();
  if (megaEvolution) {
    const megaCandidates = pokedex.filter((p) => p.isMega);
    if (megaCandidates.length === 0) throw new Error("No hay suficientes Pokémon Mega para generar un equipo con Mega Evolución");
    const megaIndex = Math.floor(Math.random() * megaCandidates.length);
    team.push(megaCandidates[megaIndex]);
  }
  while (selectedIndexes.size < TEAMSIZE - (megaEvolution ? 1 : 0)) {
    const i = Math.floor(Math.random() * candidates.length);
    selectedIndexes.add(i);
  }
  selectedIndexes.forEach((i) => team.push(candidates[i]));
  return team;
};

export const generateTeamByTypes = (types: string[], TEAMSIZE: number): Pokemon[] => {
  // Filtramos Pokémon que tengan al menos uno de los tipos seleccionados
  const candidates = pokedex.filter(
    (p) => p.types.some((t) => types.includes(t)) && p.builds && p.builds.length > 0
  );

  if (candidates.length < TEAMSIZE)
    throw new Error("No hay suficientes Pokémon de los tipos especificados");

  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();
  
  while (selectedIndexes.size < TEAMSIZE) {
    const i = Math.floor(Math.random() * candidates.length);
    selectedIndexes.add(i);
  }

  selectedIndexes.forEach((i) => team.push(candidates[i]));
  return team;
};

export const generateTeamByTypesAndMegaEvolution = (types: string[], megaEvolution: boolean, TEAMSIZE: number): Pokemon[] => {
  // Filtramos Pokémon que tengan al menos uno de los tipos seleccionados
  const candidates = pokedex.filter(
    (p) => p.types.some((t) => types.includes(t)) && !p.isMega && p.builds && p.builds.length > 0
  );

  if (candidates.length < TEAMSIZE)
    throw new Error("No hay suficientes Pokémon de los tipos especificados");
  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();
  if (megaEvolution) {
    const megaCandidates = pokedex.filter(
    (p) => p.types.some((t) => types.includes(t)) && p.isMega && p.builds && p.builds.length > 0);
    if (megaCandidates.length === 0)
      throw new Error("No hay suficientes Pokémon Mega para generar un equipo con Mega Evolución");
    const megaIndex = Math.floor(Math.random() * megaCandidates.length);
    team.push(megaCandidates[megaIndex]);
  }
  while (selectedIndexes.size < TEAMSIZE - (megaEvolution ? 1 : 0)) {
    const i = Math.floor(Math.random() * candidates.length);
    selectedIndexes.add(i);
  }  
  selectedIndexes.forEach((i) => team.push(candidates[i]));
  return team;
};

export const analyzeTeamTypes = (team: Pokemon[]): TeamTypeAnalysis[] => {
  const map: Record<string, TeamTypeAnalysis> = {};

  console.log("🧪 Analizando tipos del equipo:");
  console.log(
    team.map((p) => ({
      name: p.name,
      hasTypeEffectiveness: !!p.typeEffectiveness,
      typeEffectiveness: p.typeEffectiveness,
    }))
  );

  for (const pokemon of team) {
    if (!pokemon.typeEffectiveness) {
      console.warn(
        `⚠️ ${pokemon.name} NO tiene typeEffectiveness`,
        pokemon
      );
      continue;
    }

    for (const [type, multiplier] of Object.entries(
      pokemon.typeEffectiveness
    )) {
      if (!map[type]) {
        map[type] = { type, weak: 0, resist: 0, immune: 0 };
      }

      if (multiplier === 0) map[type].immune++;
      else if (multiplier > 1) map[type].weak++;
      else if (multiplier < 1) map[type].resist++;
    }
  }

  const result = Object.values(map).sort((a, b) => b.weak - a.weak);

  console.log("📊 Resultado análisis de tipos:", result);

  if (result.length === 0) {
    console.warn("❌ El análisis de tipos devolvió vacío", team);
  }

  return result;
};



export const analyzeTeamStats = (team: Pokemon[]): TeamStatsAnalysis => {
  const size = team.length;

  let attack = 0;
  let defense = 0;
  let spAttack = 0;
  let spDefense = 0;
  let speed = 0;
  let hp = 0;

  team.forEach(p => {
    attack += p.attack;
    defense += p.defense;
    spAttack += p.specialAttack;
    spDefense += p.specialDefense;
    speed += p.speed;
    hp += p.hp;
  });

  const offense = attack + spAttack;
  const defenseTotal = defense + spDefense + hp;
  const speedAvg = speed / size;

  const physical = attack;
  const special = spAttack;

  // 📈 Perfil general
  let teamStyle: TeamStatsAnalysis["teamStyle"] = "balanceado";
  if (offense > defenseTotal * 1.15) teamStyle = "ofensivo";
  else if (defenseTotal > offense * 1.15) teamStyle = "defensivo";

  // ⚡ Velocidad
  let speedProfile: TeamStatsAnalysis["speedProfile"] = "medio";
  if (speedAvg >= 90) speedProfile = "rápido";
  else if (speedAvg <= 70) speedProfile = "lento";

  // 🧠 Recomendaciones
  const recommendations: string[] = [];

  if (teamStyle === "ofensivo") {
    recommendations.push("Equipo muy ofensivo: cuidado con muros defensivos");
  }

  if (teamStyle === "defensivo") {
    recommendations.push("Equipo resistente pero con daño limitado");
  }

  if (physical > special * 1.2) {
    recommendations.push("Predomina el daño físico, considera los atacantes especial");
  }

  if (special > physical * 1.2) {
    recommendations.push("Predomina el daño especial, considera un atacante físico");
  }

  if (speedProfile === "lento") {
    recommendations.push("Equipo lento, vulnerable a sweepers rápidos");
  }

  if (speedProfile === "rápido") {
    recommendations.push("Equipo rápido, ideal para presión ofensiva");
  }

  return {
    offense,
    defense: defenseTotal,
    physical,
    special,
    speedAvg,
    teamStyle,
    speedProfile,
    recommendations,
  };
};


// Generar texto del equipo (equivalente a guardar TXT en backend)
export const generateTeamTxt = (team: Pokemon[]): string => {
  let text = "";
  for (const poke of team) {
    if (!poke.builds || poke.builds.length === 0) continue;
    const randomBuild = poke.builds[Math.floor(Math.random() * poke.builds.length)];
    if (randomBuild.buildText) text += `${randomBuild.buildText}\n\n`;
  }
  return text.trim();
};

export const copyToClipboard = async (text: string) => {
  await Clipboard.setStringAsync(text);
};
