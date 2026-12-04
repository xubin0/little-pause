import type {Kitten, WorldSpecies} from './types';

export type PetAction = 'pet' | 'play' | 'treat';
export const LIFE_STAGES = ['Baby', 'Young', 'Teen', 'Adult'] as const;

type PetDetails = {
  label: string;
  roomId: string;
  favorite: PetAction;
  milestones: readonly [number, number, number];
};

// Milestones are cumulative minutes of completed focus with this pet.
export const PETS = {
  cat:       {label:'Cat',       roomId:'sunroom',     favorite:'pet',   milestones:[15, 60, 150]},
  dog:       {label:'Dog',       roomId:'sunroom',     favorite:'play',  milestones:[15, 65, 165]},
  hamster:   {label:'Hamster',   roomId:'sunroom',     favorite:'treat', milestones:[10, 40, 100]},
  'guinea-pig': {label:'Guinea pig',roomId:'sunroom', favorite:'treat', milestones:[10, 45, 115]},
  ferret:    {label:'Ferret',    roomId:'sunroom',     favorite:'play',  milestones:[15, 55, 145]},
  chinchilla:{label:'Chinchilla',roomId:'sunroom',     favorite:'pet',   milestones:[15, 60, 155]},
  parakeet:  {label:'Parakeet',  roomId:'sunroom',     favorite:'play',  milestones:[10, 45, 120]},
  duck:      {label:'Duck',      roomId:'garden',      favorite:'treat', milestones:[10, 45, 120]},
  chicken:   {label:'Chicken',   roomId:'garden',      favorite:'treat', milestones:[10, 50, 125]},
  rabbit:    {label:'Rabbit',    roomId:'garden',      favorite:'pet',   milestones:[15, 50, 130]},
  frog:      {label:'Frog',      roomId:'garden',      favorite:'play',  milestones:[10, 45, 110]},
  bee:       {label:'Bee',       roomId:'garden',      favorite:'treat', milestones:[10, 35, 90]},
  butterfly: {label:'Butterfly', roomId:'garden',      favorite:'play',  milestones:[10, 40, 95]},
  fox:       {label:'Fox',       roomId:'garden',      favorite:'play',  milestones:[20, 75, 180]},
  turtle:    {label:'Turtle',    roomId:'garden',      favorite:'treat', milestones:[25, 90, 210]},
  cow:       {label:'Cow',       roomId:'animal-farm', favorite:'pet',   milestones:[20, 80, 200]},
  sheep:     {label:'Sheep',     roomId:'animal-farm', favorite:'pet',   milestones:[20, 70, 175]},
  pig:       {label:'Pig',       roomId:'animal-farm', favorite:'treat', milestones:[15, 70, 160]},
  goat:      {label:'Goat',      roomId:'animal-farm', favorite:'play',  milestones:[15, 60, 155]},
  horse:     {label:'Horse',     roomId:'animal-farm', favorite:'play',  milestones:[20, 80, 205]},
  donkey:    {label:'Donkey',    roomId:'animal-farm', favorite:'treat', milestones:[15, 65, 170]},
  alpaca:    {label:'Alpaca',    roomId:'animal-farm', favorite:'pet',   milestones:[15, 70, 185]},
  turkey:    {label:'Turkey',    roomId:'animal-farm', favorite:'treat', milestones:[10, 50, 130]},
  snail:     {label:'Snail',     roomId:'flower-garden',favorite:'treat',milestones:[10, 40, 105]},
} as const satisfies Partial<Record<WorldSpecies, PetDetails>>;

export type PetSpecies = keyof typeof PETS;
export const PET_SPECIES = Object.keys(PETS) as PetSpecies[];
export const WORLD_SPECIES: WorldSpecies[] = [...PET_SPECIES, 'plant', 'flower'];
export const speciesOf = (pet: Pick<Kitten,'species'>) => pet.species ?? 'cat';

export function petDetails(pet: Pick<Kitten,'species'>): PetDetails|undefined {
  const species = speciesOf(pet);
  return species === 'plant' || species === 'flower' ? undefined : PETS[species];
}

export function lifeStage(pet: Pick<Kitten,'species'|'playSeconds'>) {
  const seconds = pet.playSeconds ?? 0;
  return petDetails(pet)?.milestones.filter(minutes => seconds >= minutes * 60).length ?? 0;
}

export function nextStageSeconds(pet: Pick<Kitten,'species'|'playSeconds'>) {
  const next = petDetails(pet)?.milestones[lifeStage(pet)];
  return next === undefined ? undefined : next * 60;
}
