import {PETS, PET_SPECIES, speciesOf} from './companions';
import type {Kitten, WorldSpecies} from './types';

export const PLANTS = ['Basil','Mint','Tomato','Carrot','Sunflower','Strawberry','Lavender','Rosemary','Pea','Pepper'] as const;
export const FLOWERS = ['Rose','Tulip','Daisy','Lily','Iris','Violet','Marigold','Peony','Poppy','Orchid'] as const;

type Collectible = {
  id: string;
  label: string;
  roomId: string;
  species: WorldSpecies;
  variant?: string;
};

export const COLLECTION: Collectible[] = [
  ...PET_SPECIES.map(species=>({id:species,label:PETS[species].label,roomId:PETS[species].roomId,species})),
  ...PLANTS.map(variant=>({id:`plant:${variant}`,label:variant,roomId:'plant-farm',species:'plant' as const,variant})),
  ...FLOWERS.map(variant=>({id:`flower:${variant}`,label:variant,roomId:'flower-garden',species:'flower' as const,variant})),
];

const entryIds=new Set(COLLECTION.map(entry=>entry.id));
export const isCollectibleId=(id:unknown):id is string=>typeof id==='string'&&entryIds.has(id);

export function collectibleId(entity:Pick<Kitten,'species'|'variant'|'name'|'coat'>) {
  const species=speciesOf(entity);
  if(species!=='plant'&&species!=='flower')return species;
  const variants=species==='plant'?PLANTS:FLOWERS;
  const variant=variants.find(name=>name===entity.variant)
    ??variants.find(name=>name===entity.name)
    ??variants[entity.coat%variants.length];
  return `${species}:${variant}`;
}
