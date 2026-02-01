/**
 * Cost Segregation Calculator Utilities
 *
 * Cost segregation is a tax strategy that accelerates depreciation deductions
 * by reclassifying real property assets into personal property categories
 * with shorter depreciation lives.
 */

// Property type allocation percentages (typical ranges)
export const PROPERTY_TYPE_ALLOCATIONS = {
  office: {
    name: 'Office Building',
    personalProperty: { min: 15, max: 25, default: 20 },
    landImprovements: { min: 5, max: 15, default: 10 },
  },
  retail: {
    name: 'Retail/Shopping Center',
    personalProperty: { min: 15, max: 30, default: 22 },
    landImprovements: { min: 8, max: 18, default: 12 },
  },
  industrial: {
    name: 'Industrial/Warehouse',
    personalProperty: { min: 10, max: 20, default: 15 },
    landImprovements: { min: 10, max: 20, default: 15 },
  },
  multifamily: {
    name: 'Multifamily/Apartment',
    personalProperty: { min: 20, max: 35, default: 25 },
    landImprovements: { min: 5, max: 15, default: 8 },
  },
  hotel: {
    name: 'Hotel/Hospitality',
    personalProperty: { min: 25, max: 40, default: 32 },
    landImprovements: { min: 5, max: 12, default: 8 },
  },
  restaurant: {
    name: 'Restaurant',
    personalProperty: { min: 30, max: 45, default: 38 },
    landImprovements: { min: 5, max: 15, default: 10 },
  },
  medical: {
    name: 'Medical/Healthcare',
    personalProperty: { min: 20, max: 35, default: 28 },
    landImprovements: { min: 5, max: 12, default: 8 },
  },
  manufacturing: {
    name: 'Manufacturing Facility',
    personalProperty: { min: 15, max: 30, default: 22 },
    landImprovements: { min: 10, max: 20, default: 15 },
  },
};

// Depreciation recovery periods (in years)
export const DEPRECIATION_PERIODS = {
  personalProperty5Year: 5,
  personalProperty7Year: 7,
  landImprovements: 15,
  residentialBuilding: 27.5,
  commercialBuilding: 39,
};

// MACRS depreciation rates for 5-year property (half-year convention)
export const MACRS_5_YEAR = [0.20, 0.32, 0.192, 0.1152, 0.1152, 0.0576];

// MACRS depreciation rates for 7-year property (half-year convention)
export const MACRS_7_YEAR = [0.1429, 0.2449, 0.1749, 0.1249, 0.0893, 0.0892, 0.0893, 0.0446];

// MACRS depreciation rates for 15-year property (half-year convention)
export const MACRS_15_YEAR = [
  0.05, 0.095, 0.0855, 0.077, 0.0693, 0.0623, 0.059, 0.059,
  0.0591, 0.059, 0.0591, 0.059, 0.0591, 0.059, 0.0591, 0.0295
];

/**
 * Calculate the depreciable basis (purchase price minus land value)
 */
export function calculateDepreciableBasis(purchasePrice, landValue) {
  return Math.max(0, purchasePrice - landValue);
}

/**
 * Calculate cost allocations based on property type
 */
export function calculateAllocations(depreciableBasis, propertyType, customAllocations = null) {
  const allocations = customAllocations || PROPERTY_TYPE_ALLOCATIONS[propertyType];

  const personalPropertyPercent = allocations.personalProperty?.default || allocations.personalProperty || 0;
  const landImprovementsPercent = allocations.landImprovements?.default || allocations.landImprovements || 0;

  const personalPropertyValue = depreciableBasis * (personalPropertyPercent / 100);
  const landImprovementsValue = depreciableBasis * (landImprovementsPercent / 100);
  const buildingValue = depreciableBasis - personalPropertyValue - landImprovementsValue;

  return {
    personalProperty: {
      percent: personalPropertyPercent,
      value: personalPropertyValue,
    },
    landImprovements: {
      percent: landImprovementsPercent,
      value: landImprovementsValue,
    },
    building: {
      percent: 100 - personalPropertyPercent - landImprovementsPercent,
      value: buildingValue,
    },
  };
}

/**
 * Calculate annual depreciation using straight-line method
 */
export function calculateStraightLineDepreciation(value, years) {
  return value / years;
}

/**
 * Calculate depreciation schedule using MACRS rates
 */
export function calculateMACRSSchedule(value, rates) {
  return rates.map((rate, index) => ({
    year: index + 1,
    depreciation: value * rate,
    rate: rate * 100,
  }));
}

/**
 * Calculate first-year depreciation with cost segregation
 */
export function calculateFirstYearDepreciation(allocations, isResidential = false) {
  const buildingYears = isResidential ? 27.5 : 39;

  // 5-year property first year (20% with half-year convention)
  const personalProperty5Year = allocations.personalProperty.value * 0.6 * MACRS_5_YEAR[0];

  // 7-year property first year
  const personalProperty7Year = allocations.personalProperty.value * 0.4 * MACRS_7_YEAR[0];

  // 15-year land improvements first year
  const landImprovements = allocations.landImprovements.value * MACRS_15_YEAR[0];

  // Building straight-line first year (half-year)
  const building = allocations.building.value / buildingYears / 2;

  return {
    personalProperty5Year,
    personalProperty7Year,
    landImprovements,
    building,
    total: personalProperty5Year + personalProperty7Year + landImprovements + building,
  };
}

/**
 * Calculate first-year depreciation without cost segregation (straight-line only)
 */
export function calculateFirstYearWithoutCostSeg(depreciableBasis, isResidential = false) {
  const years = isResidential ? 27.5 : 39;
  // Half-year convention for first year
  return depreciableBasis / years / 2;
}

/**
 * Calculate bonus depreciation (100% for assets placed in service)
 * Note: Bonus depreciation phases down after 2022:
 * 2023: 80%, 2024: 60%, 2025: 40%, 2026: 20%, 2027+: 0%
 */
export function calculateBonusDepreciation(allocations, bonusPercent = 60) {
  const eligibleAmount = allocations.personalProperty.value + allocations.landImprovements.value;
  return eligibleAmount * (bonusPercent / 100);
}

/**
 * Calculate tax savings from cost segregation
 */
export function calculateTaxSavings(
  purchasePrice,
  landValue,
  propertyType,
  taxRate,
  isResidential = false,
  bonusDepreciationPercent = 60,
  customAllocations = null
) {
  const depreciableBasis = calculateDepreciableBasis(purchasePrice, landValue);
  const allocations = calculateAllocations(depreciableBasis, propertyType, customAllocations);

  // First year depreciation with cost segregation
  const firstYearWithCostSeg = calculateFirstYearDepreciation(allocations, isResidential);

  // Bonus depreciation on eligible assets
  const bonusDepreciation = calculateBonusDepreciation(allocations, bonusDepreciationPercent);

  // First year depreciation without cost segregation
  const firstYearWithoutCostSeg = calculateFirstYearWithoutCostSeg(depreciableBasis, isResidential);

  // Total first year with cost seg and bonus depreciation
  const totalFirstYearWithCostSeg = firstYearWithCostSeg.total + bonusDepreciation;

  // Additional depreciation from cost segregation
  const additionalDepreciation = totalFirstYearWithCostSeg - firstYearWithoutCostSeg;

  // Tax savings
  const firstYearTaxSavings = additionalDepreciation * (taxRate / 100);

  // Calculate 5-year projections
  const fiveYearProjection = calculateFiveYearProjection(
    allocations,
    depreciableBasis,
    isResidential,
    taxRate,
    bonusDepreciationPercent
  );

  return {
    depreciableBasis,
    allocations,
    firstYear: {
      withCostSeg: totalFirstYearWithCostSeg,
      withoutCostSeg: firstYearWithoutCostSeg,
      additionalDepreciation,
      taxSavings: firstYearTaxSavings,
    },
    bonusDepreciation,
    fiveYearProjection,
  };
}

/**
 * Calculate 5-year depreciation projection
 */
export function calculateFiveYearProjection(
  allocations,
  depreciableBasis,
  isResidential,
  taxRate,
  bonusDepreciationPercent
) {
  const buildingYears = isResidential ? 27.5 : 39;
  const projection = [];

  // Calculate remaining basis after bonus depreciation
  const bonusAmount = (allocations.personalProperty.value + allocations.landImprovements.value) * (bonusDepreciationPercent / 100);
  const remainingPersonalProperty = allocations.personalProperty.value * (1 - bonusDepreciationPercent / 100);
  const remainingLandImprovements = allocations.landImprovements.value * (1 - bonusDepreciationPercent / 100);

  let cumulativeWithCostSeg = 0;
  let cumulativeWithoutCostSeg = 0;

  for (let year = 1; year <= 5; year++) {
    // With cost segregation
    let yearlyWithCostSeg = 0;

    if (year === 1) {
      yearlyWithCostSeg += bonusAmount;
    }

    // 5-year property (60% of personal property)
    if (year <= 6) {
      yearlyWithCostSeg += remainingPersonalProperty * 0.6 * (MACRS_5_YEAR[year - 1] || 0);
    }

    // 7-year property (40% of personal property)
    if (year <= 8) {
      yearlyWithCostSeg += remainingPersonalProperty * 0.4 * (MACRS_7_YEAR[year - 1] || 0);
    }

    // 15-year land improvements
    if (year <= 16) {
      yearlyWithCostSeg += remainingLandImprovements * (MACRS_15_YEAR[year - 1] || 0);
    }

    // Building (straight-line, half-year first year)
    const buildingDepreciation = year === 1
      ? allocations.building.value / buildingYears / 2
      : allocations.building.value / buildingYears;
    yearlyWithCostSeg += buildingDepreciation;

    cumulativeWithCostSeg += yearlyWithCostSeg;

    // Without cost segregation
    const yearlyWithoutCostSeg = year === 1
      ? depreciableBasis / buildingYears / 2
      : depreciableBasis / buildingYears;
    cumulativeWithoutCostSeg += yearlyWithoutCostSeg;

    const additionalDepreciation = yearlyWithCostSeg - yearlyWithoutCostSeg;
    const taxSavings = additionalDepreciation * (taxRate / 100);

    projection.push({
      year,
      withCostSeg: yearlyWithCostSeg,
      withoutCostSeg: yearlyWithoutCostSeg,
      additionalDepreciation,
      taxSavings,
      cumulativeWithCostSeg,
      cumulativeWithoutCostSeg,
      cumulativeTaxSavings: (cumulativeWithCostSeg - cumulativeWithoutCostSeg) * (taxRate / 100),
    });
  }

  return projection;
}

/**
 * Format currency value
 */
export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage value
 */
export function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}
