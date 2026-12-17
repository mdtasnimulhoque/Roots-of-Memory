import { PlantProfile } from '../../types/plant';
import { PLANTS_BATCH_1 } from './batch1';
import { PLANTS_BATCH_2 } from './batch2';
import { PLANTS_BATCH_3 } from './batch3';
import { PLANTS_BATCH_4 } from './batch4';
import { PLANTS_BATCH_5 } from './batch5';
import { PLANTS_BATCH_6 } from './batch6';

export const ALL_PLANTS: PlantProfile[] = [
  ...PLANTS_BATCH_1,
  ...PLANTS_BATCH_2,
  ...PLANTS_BATCH_3,
  ...PLANTS_BATCH_4,
  ...PLANTS_BATCH_5,
  ...PLANTS_BATCH_6,
];

export function getPlantById(id: string): PlantProfile | undefined {
  return ALL_PLANTS.find((p) => p.id === id);
}
