/**
 * ReServe Pure Servings Calculator
 */

export type FoodCategory =
  | "RICE_BIRYANI"
  | "DAL_GRAVY"
  | "ROTI_BREAD"
  | "DRY_SABZI"
  | "SWEETS"
  | "SNACKS"
  | "PACKAGED"
  | "FRUITS"
  | "OTHER";

export type MeasurementUnit =
  | "KILOGRAMS"
  | "LITRES"
  | "PIECES"
  | "PACKETS"
  | "VESSELS"
  | "TRAYS";

export interface FoodItemInput {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: MeasurementUnit;
  approxKgPerContainer?: number; // for vessels and trays
}

export interface PortionConfig {
  riceBiryaniGrams: number; // default 275
  dalGravyMl: number; // default 175
  rotiBreadPieces: number; // default 3.5
  drySabziGrams: number; // default 125
  sweetsPieces: number; // default 1.5
  snacksGrams: number; // default 100
  packagedPackets: number; // default 1
  fruitsGrams: number; // default 150
  otherGrams: number; // default 200
}

export const DEFAULT_PORTIONS: PortionConfig = {
  riceBiryaniGrams: 275,
  dalGravyMl: 175,
  rotiBreadPieces: 3.5,
  drySabziGrams: 125,
  sweetsPieces: 1.5,
  snacksGrams: 100,
  packagedPackets: 1,
  fruitsGrams: 150,
  otherGrams: 200,
};

export interface ItemServingsResult {
  foodName: string;
  category: FoodCategory;
  quantityInBaseUnit: number;
  baseUnitName: string;
  portionSize: number;
  servings: number;
  weightInKg: number;
  itemType: "MAIN" | "SIDE" | "STANDALONE";
}

export interface ServingsCalculationResult {
  items: ItemServingsResult[];
  totalMainServings: number;
  totalSideServings: number;
  totalStandaloneServings: number;
  totalMeals: number; // balanced full meals
  estimatedAdultServings: number;
  estimatedChildrenServings: number;
  totalWeightKg: number;
  assumptions: string[];
}

/**
 * Converts quantity and unit into base measurement unit (grams, ml, pieces, packets) and kg weight
 */
export function convertToBaseUnit(
  quantity: number,
  unit: MeasurementUnit,
  approxKgPerContainer?: number
): { baseQuantity: number; baseUnitName: string; weightKg: number } {
  switch (unit) {
    case "KILOGRAMS":
      return {
        baseQuantity: quantity * 1000,
        baseUnitName: "grams",
        weightKg: quantity,
      };
    case "LITRES":
      // Configurable estimation assumption: 1 litre ~ 1000 ml ~ 1 kg
      return {
        baseQuantity: quantity * 1000,
        baseUnitName: "ml",
        weightKg: quantity,
      };
    case "PIECES":
      return {
        baseQuantity: quantity,
        baseUnitName: "pieces",
        weightKg: quantity * 0.05, // default ~50g/piece estimate for weight tally
      };
    case "PACKETS":
      return {
        baseQuantity: quantity,
        baseUnitName: "packets",
        weightKg: quantity * 0.1, // default ~100g/packet
      };
    case "VESSELS": {
      const perVesselKg = approxKgPerContainer && approxKgPerContainer > 0 ? approxKgPerContainer : 5;
      const totalKg = quantity * perVesselKg;
      return {
        baseQuantity: totalKg * 1000,
        baseUnitName: "grams",
        weightKg: totalKg,
      };
    }
    case "TRAYS": {
      const perTrayKg = approxKgPerContainer && approxKgPerContainer > 0 ? approxKgPerContainer : 3;
      const totalKg = quantity * perTrayKg;
      return {
        baseQuantity: totalKg * 1000,
        baseUnitName: "grams",
        weightKg: totalKg,
      };
    }
    default:
      return {
        baseQuantity: quantity * 1000,
        baseUnitName: "grams",
        weightKg: quantity,
      };
  }
}

export function classifyItemType(category: FoodCategory): "MAIN" | "SIDE" | "STANDALONE" {
  if (category === "RICE_BIRYANI" || category === "ROTI_BREAD") {
    return "MAIN";
  }
  if (category === "DAL_GRAVY" || category === "DRY_SABZI") {
    return "SIDE";
  }
  return "STANDALONE";
}

export function getPortionForCategory(
  category: FoodCategory,
  config: PortionConfig = DEFAULT_PORTIONS
): number {
  switch (category) {
    case "RICE_BIRYANI":
      return config.riceBiryaniGrams;
    case "DAL_GRAVY":
      return config.dalGravyMl;
    case "ROTI_BREAD":
      return config.rotiBreadPieces;
    case "DRY_SABZI":
      return config.drySabziGrams;
    case "SWEETS":
      return config.sweetsPieces;
    case "SNACKS":
      return config.snacksGrams;
    case "PACKAGED":
      return config.packagedPackets;
    case "FRUITS":
      return config.fruitsGrams;
    case "OTHER":
    default:
      return config.otherGrams;
  }
}

/**
 * Calculates complete servings and balanced full meals for a set of donated food items
 */
export function calculateServings(
  items: FoodItemInput[],
  config: PortionConfig = DEFAULT_PORTIONS
): ServingsCalculationResult {
  const itemResults: ItemServingsResult[] = items.map((item) => {
    const { baseQuantity, baseUnitName, weightKg } = convertToBaseUnit(
      item.quantity,
      item.unit,
      item.approxKgPerContainer
    );
    const portionSize = getPortionForCategory(item.category, config);
    const servings = Math.round((baseQuantity / portionSize) * 10) / 10;
    const itemType = classifyItemType(item.category);

    return {
      foodName: item.foodName,
      category: item.category,
      quantityInBaseUnit: baseQuantity,
      baseUnitName,
      portionSize,
      servings,
      weightInKg: Math.round(weightKg * 100) / 100,
      itemType,
    };
  });

  const totalMainServings = itemResults
    .filter((i) => i.itemType === "MAIN")
    .reduce((sum, i) => sum + i.servings, 0);

  const totalSideServings = itemResults
    .filter((i) => i.itemType === "SIDE")
    .reduce((sum, i) => sum + i.servings, 0);

  const totalStandaloneServings = itemResults
    .filter((i) => i.itemType === "STANDALONE")
    .reduce((sum, i) => sum + i.servings, 0);

  const totalWeightKg = Math.round(
    itemResults.reduce((sum, i) => sum + i.weightInKg, 0) * 100
  ) / 100;

  let totalMeals: number;

  if (totalMainServings > 0 && totalSideServings > 0) {
    // Balanced full meal requires both main carb and side protein/veggie
    totalMeals = Math.floor(Math.min(totalMainServings, totalSideServings));
  } else if (totalMainServings > 0) {
    totalMeals = Math.floor(totalMainServings);
  } else if (totalSideServings > 0) {
    totalMeals = Math.floor(totalSideServings);
  } else {
    totalMeals = Math.floor(totalStandaloneServings);
  }

  // Children portion factor assumption ~ 0.6 of adult portion
  const estimatedAdultServings = totalMeals;
  const estimatedChildrenServings = Math.floor(totalMeals / 0.6);

  const assumptions = [
    "1 ml liquid is estimated as approx 1 g for culinary density calculation",
    "Balanced meal equals min(main carb servings, side curry/veggie servings) when both exist",
    "Child portion demand is estimated at 60% of standard adult nutritional portion",
    "Results represent nutritional estimates; actual portions depend on distribution conditions",
  ];

  return {
    items: itemResults,
    totalMainServings: Math.round(totalMainServings),
    totalSideServings: Math.round(totalSideServings),
    totalStandaloneServings: Math.round(totalStandaloneServings),
    totalMeals,
    estimatedAdultServings,
    estimatedChildrenServings,
    totalWeightKg,
    assumptions,
  };
}

/**
 * Calculates people fed given age demographics at receiver location
 * Age factor: (adults × 1.0 + children × 0.6 + elderly × 0.8) / total_people
 * people_fed = floor(allocated_meals / age_factor)
 */
export function calculatePeopleFed(
  allocatedMeals: number,
  demographics: { adults: number; children: number; elderly: number }
): { peopleFed: number; ageFactor: number } {
  const { adults, children, elderly } = demographics;
  const total = adults + children + elderly;
  if (total <= 0 || allocatedMeals <= 0) {
    return { peopleFed: allocatedMeals, ageFactor: 1.0 };
  }

  const weightedSum = adults * 1.0 + children * 0.6 + elderly * 0.8;
  const ageFactor = Math.round((weightedSum / total) * 1000) / 1000;
  const peopleFed = Math.floor(allocatedMeals / ageFactor);

  return {
    peopleFed,
    ageFactor,
  };
}
