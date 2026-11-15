import { describe, it, expect } from "vitest";
import {
  convertToBaseUnit,
  calculateServings,
  calculatePeopleFed,
  DEFAULT_PORTIONS,
  FoodItemInput,
} from "../lib/core/servings";

describe("Servings Calculator", () => {
  it("converts kilograms to grams base unit accurately", () => {
    const res = convertToBaseUnit(5, "KILOGRAMS");
    expect(res.baseQuantity).toBe(5000);
    expect(res.baseUnitName).toBe("grams");
    expect(res.weightKg).toBe(5);
  });

  it("converts litres to ml base unit assuming 1ml ~ 1g", () => {
    const res = convertToBaseUnit(10, "LITRES");
    expect(res.baseQuantity).toBe(10000);
    expect(res.baseUnitName).toBe("ml");
    expect(res.weightKg).toBe(10);
  });

  it("converts vessels using approxKgPerContainer", () => {
    const res = convertToBaseUnit(2, "VESSELS", 15);
    expect(res.baseQuantity).toBe(30000);
    expect(res.weightKg).toBe(30);
  });

  it("calculates balanced meals when main carb and side curry exist", () => {
    const items: FoodItemInput[] = [
      {
        foodName: "Steamed Rice",
        category: "RICE_BIRYANI",
        quantity: 5.5, // 5500g -> 5500 / 275 = 20 servings
        unit: "KILOGRAMS",
      },
      {
        foodName: "Dal Tadka",
        category: "DAL_GRAVY",
        quantity: 3.5, // 3500ml -> 3500 / 175 = 20 servings
        unit: "LITRES",
      },
    ];

    const result = calculateServings(items, DEFAULT_PORTIONS);
    expect(result.totalMainServings).toBe(20);
    expect(result.totalSideServings).toBe(20);
    expect(result.totalMeals).toBe(20);
    expect(result.totalWeightKg).toBe(9);
  });

  it("limits balanced meals to the minimum of main and side servings", () => {
    const items: FoodItemInput[] = [
      {
        foodName: "Biryani",
        category: "RICE_BIRYANI",
        quantity: 11, // 11000g -> 40 servings
        unit: "KILOGRAMS",
      },
      {
        foodName: "Raita Gravy",
        category: "DAL_GRAVY",
        quantity: 1.75, // 1750ml -> 10 servings
        unit: "LITRES",
      },
    ];

    const result = calculateServings(items, DEFAULT_PORTIONS);
    expect(result.totalMainServings).toBe(40);
    expect(result.totalSideServings).toBe(10);
    expect(result.totalMeals).toBe(10); // limited by side curry
  });

  it("calculates standalone meals when only snacks or sweets provided", () => {
    const items: FoodItemInput[] = [
      {
        foodName: "Samosas",
        category: "SNACKS",
        quantity: 5, // 5000g -> 50 servings
        unit: "KILOGRAMS",
      },
    ];

    const result = calculateServings(items, DEFAULT_PORTIONS);
    expect(result.totalStandaloneServings).toBe(50);
    expect(result.totalMeals).toBe(50);
  });

  it("calculates people fed with weighted age demographics", () => {
    // 50 adults (1.0), 50 children (0.6), 0 elderly
    // weightedSum = 50 + 30 = 80; total = 100; ageFactor = 0.8
    // allocatedMeals = 40 => peopleFed = floor(40 / 0.8) = 50 people
    const demographics = { adults: 50, children: 50, elderly: 0 };
    const { peopleFed, ageFactor } = calculatePeopleFed(40, demographics);

    expect(ageFactor).toBe(0.8);
    expect(peopleFed).toBe(50);
  });
});
