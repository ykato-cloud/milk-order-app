export type FacilityType = '認可保育園' | '小規模保育園';

const FACILITY_LIMITS = {
  '認可保育園': { min: 6, max: 11 },
  '小規模保育園': { min: 1, max: 2 },
};

const ML_PER_CHILD = {
  infants:    { min: 80,  max: 130, std: 130 },
  toddlers34: { min: 130, max: 200, std: 165 },
  toddlers5:  { min: 130, max: 200, std: 200 },
};

export function calcBottles(
  facilityType: FacilityType,
  infants: number,
  toddlers34: number,
  toddlers5: number,
) {
  const minMl =
    infants * ML_PER_CHILD.infants.min +
    toddlers34 * ML_PER_CHILD.toddlers34.min +
    toddlers5 * ML_PER_CHILD.toddlers5.min;

  const maxMl =
    infants * ML_PER_CHILD.infants.max +
    toddlers34 * ML_PER_CHILD.toddlers34.max +
    toddlers5 * ML_PER_CHILD.toddlers5.max;

  const stdMl =
    infants * ML_PER_CHILD.infants.std +
    toddlers34 * ML_PER_CHILD.toddlers34.std +
    toddlers5 * ML_PER_CHILD.toddlers5.std;

  const limits = FACILITY_LIMITS[facilityType];

  const minBottles = Math.ceil(minMl / 1000);
  const maxBottles = Math.ceil(maxMl / 1000);
  const stdBottles = Math.ceil(stdMl / 1000);

  const recommended = Math.max(Math.min(stdBottles, limits.max), limits.min);

  return {
    minMl, maxMl, stdMl,
    minBottles, maxBottles, stdBottles,
    recommended,
    facilityMin: limits.min,
    facilityMax: limits.max,
  };
}
