import { Pokemon } from "./pokedex";
import pokedexData from "../data/pokemon.json";
import * as Clipboard from 'expo-clipboard';
const pokedex: Pokemon[] = pokedexData as Pokemon[];

const TEAMSIZE = 6;

export const generateRandomTeam = (): Pokemon[] => {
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

export const generateRandomTeamwithMegaEvolution = (megaEvolution: boolean): Pokemon[] => {
  const candidates = pokedex.filter((p) => p.builds && !p.isMega && p.builds.length > 0);
  if (candidates.length < TEAMSIZE) throw new Error("No hay suficientes Pokémon con builds para generar un equipo");

  const team: Pokemon[] = [];
  const selectedIndexes = new Set<number>();

  if (megaEvolution) {
    const megaCandidates = pokedex.filter((p) => p.isMega);
    if (megaCandidates.length === 0) throw new Error("No hay suficientes Pokémon Mega para generar un equipo con Mega Evolución");
    const megaIndex = Math.floor(Math.random() * megaCandidates.length);
    team.push(megaCandidates[megaIndex]);
    selectedIndexes.add(candidates.indexOf(megaCandidates[megaIndex]));
  }

  while (selectedIndexes.size < TEAMSIZE) {
    const index = Math.floor(Math.random() * candidates.length);
    selectedIndexes.add(index);
  }

  selectedIndexes.forEach((i) => team.push(candidates[i]));
  return team;
  }

export const generateTeamNumberLegendarys = (legendaryCount: number): Pokemon[] => {
  if (legendaryCount < 0 || legendaryCount > TEAMSIZE) throw new Error(`El número de legendarios debe estar entre 0 y ${TEAMSIZE}`);

  const legendary = pokedex.filter((p) => p.isLegendary && p.builds && p.builds.length > 0);
  const nonLegendary = pokedex.filter((p) => !p.isLegendary && p.builds && p.builds.length > 0);

  if (legendary.length < legendaryCount || nonLegendary.length < TEAMSIZE - legendaryCount) {
    throw new Error("No hay suficientes Pokémon para generar el equipo con la cantidad de legendarios indicada");
  }

  const team: Pokemon[] = [];
  const pickRandom = (array: Pokemon[], count: number): Pokemon[] => {
    const selected = new Set<number>();
    const result: Pokemon[] = [];
    while (selected.size < count) {
      const i = Math.floor(Math.random() * array.length);
      selected.add(i);
    }
    selected.forEach((i) => result.push(array[i]));
    return result;
  };

  team.push(...pickRandom(legendary, legendaryCount));
  team.push(...pickRandom(nonLegendary, TEAMSIZE - legendaryCount));

  return team;
};

export const generateTeamNumberLegendaryAndMegaEvolution = (legendaryCount: number, megaEvolution: boolean): Pokemon[] => {
  if (legendaryCount < 0 || legendaryCount > TEAMSIZE) throw new Error(`El número de legendarios debe estar entre 0 y ${TEAMSIZE}`);
  const legendary = pokedex.filter((p) => p.isLegendary && p.builds && p.builds.length > 0);
  const nonLegendary = pokedex.filter((p) => !p.isLegendary && p.builds && p.builds.length > 0);
  const megaCandidates = pokedex.filter((p) => p.isMega && p.builds && p.builds.length > 0);
  if (legendary.length < legendaryCount || nonLegendary.length < TEAMSIZE - legendaryCount || (megaEvolution && megaCandidates.length === 0)) {
    throw new Error("No hay suficientes Pokémon para generar el equipo con la cantidad de legendarios indicada");
  }
  const team: Pokemon[] = [];
  const legendaryTeam = legendary.slice(0, legendaryCount);
  const nonLegendaryTeam = nonLegendary.slice(0, TEAMSIZE - legendaryCount);
  team.push(...legendaryTeam);
  team.push(...nonLegendaryTeam);
  if (megaEvolution) {
    const megaIndex = Math.floor(Math.random() * megaCandidates.length);
    team.push(megaCandidates[megaIndex]);
  }
  return team;
};

export const generateTeamGenerationNumbers = (generations: number[]): Pokemon[] => {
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

export const generateTeamByGenerationAnMegaEvolution = (generations: number[], megaEvolution: boolean): Pokemon[] => {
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

export const generateTeamByTypes = (types: string[]): Pokemon[] => {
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

export const generateTeamByTypesAndMegaEvolution = (types: string[], megaEvolution: boolean): Pokemon[] => {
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
