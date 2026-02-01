import { useState, useMemo } from 'react';
import {
  PROPERTY_TYPE_ALLOCATIONS,
  calculateTaxSavings,
  formatCurrency,
  formatPercent,
} from '../utils/calculations';

function InputField({ label, value, onChange, type = 'text', prefix, suffix, min, max, step, helpText }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
          min={min}
          max={max}
          step={step}
          className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-8' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
            {suffix}
          </span>
        )}
      </div>
      {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ResultCard({ title, value, subtitle, highlight = false }) {
  return (
    <div className={`p-4 rounded-lg ${highlight ? 'bg-green-50 border-2 border-green-200' : 'bg-gray-50'}`}>
      <p className="text-sm text-gray-600">{title}</p>
      <p className={`text-2xl font-bold ${highlight ? 'text-green-600' : 'text-gray-900'}`}>
        {value}
      </p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}

function AllocationBar({ label, percent, value, color }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-600">{formatPercent(percent)} ({formatCurrency(value)})</span>
      </div>
      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-300`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function CostSegregationCalculator() {
  const [purchasePrice, setPurchasePrice] = useState(2000000);
  const [landValue, setLandValue] = useState(400000);
  const [propertyType, setPropertyType] = useState('office');
  const [taxRate, setTaxRate] = useState(37);
  const [isResidential, setIsResidential] = useState(false);
  const [bonusDepreciationPercent, setBonusDepreciationPercent] = useState(60);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customPersonalProperty, setCustomPersonalProperty] = useState(20);
  const [customLandImprovements, setCustomLandImprovements] = useState(10);
  const [useCustomAllocations, setUseCustomAllocations] = useState(false);

  const propertyTypeOptions = Object.entries(PROPERTY_TYPE_ALLOCATIONS).map(([key, value]) => ({
    value: key,
    label: value.name,
  }));

  const results = useMemo(() => {
    const customAllocations = useCustomAllocations
      ? {
          personalProperty: { default: customPersonalProperty },
          landImprovements: { default: customLandImprovements },
        }
      : null;

    return calculateTaxSavings(
      purchasePrice,
      landValue,
      propertyType,
      taxRate,
      isResidential,
      bonusDepreciationPercent,
      customAllocations
    );
  }, [
    purchasePrice,
    landValue,
    propertyType,
    taxRate,
    isResidential,
    bonusDepreciationPercent,
    useCustomAllocations,
    customPersonalProperty,
    customLandImprovements,
  ]);

  const totalFiveYearSavings = results.fiveYearProjection.reduce(
    (sum, year) => sum + year.taxSavings,
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Cost Segregation Calculator
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Estimate your potential tax savings through cost segregation. This strategy accelerates
            depreciation deductions by reclassifying building components into shorter-life property classes.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Property Details</h2>

            <InputField
              label="Purchase Price"
              value={purchasePrice}
              onChange={setPurchasePrice}
              type="number"
              prefix="$"
              min={0}
              step={10000}
            />

            <InputField
              label="Land Value"
              value={landValue}
              onChange={setLandValue}
              type="number"
              prefix="$"
              min={0}
              step={10000}
              helpText="Land is not depreciable. Typically 15-25% of purchase price."
            />

            <SelectField
              label="Property Type"
              value={propertyType}
              onChange={setPropertyType}
              options={propertyTypeOptions}
            />

            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isResidential}
                  onChange={(e) => setIsResidential(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  Residential rental property (27.5 year depreciation)
                </span>
              </label>
            </div>

            <InputField
              label="Marginal Tax Rate"
              value={taxRate}
              onChange={setTaxRate}
              type="number"
              suffix="%"
              min={0}
              max={50}
              step={1}
              helpText="Combined federal and state tax rate"
            />

            <InputField
              label="Bonus Depreciation Rate"
              value={bonusDepreciationPercent}
              onChange={setBonusDepreciationPercent}
              type="number"
              suffix="%"
              min={0}
              max={100}
              step={20}
              helpText="2024: 60%, 2025: 40%, 2026: 20%"
            />

            {/* Advanced Options */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
              >
                {showAdvanced ? '- Hide' : '+ Show'} Advanced Options
              </button>

              {showAdvanced && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <label className="flex items-center gap-2 cursor-pointer mb-4">
                    <input
                      type="checkbox"
                      checked={useCustomAllocations}
                      onChange={(e) => setUseCustomAllocations(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">
                      Use custom allocation percentages
                    </span>
                  </label>

                  {useCustomAllocations && (
                    <>
                      <InputField
                        label="Personal Property %"
                        value={customPersonalProperty}
                        onChange={setCustomPersonalProperty}
                        type="number"
                        suffix="%"
                        min={0}
                        max={60}
                        step={1}
                      />
                      <InputField
                        label="Land Improvements %"
                        value={customLandImprovements}
                        onChange={setCustomLandImprovements}
                        type="number"
                        suffix="%"
                        min={0}
                        max={40}
                        step={1}
                      />
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Estimated Tax Savings</h2>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <ResultCard
                  title="First Year Tax Savings"
                  value={formatCurrency(results.firstYear.taxSavings)}
                  subtitle="Additional deductions in Year 1"
                  highlight
                />
                <ResultCard
                  title="5-Year Tax Savings"
                  value={formatCurrency(totalFiveYearSavings)}
                  subtitle="Cumulative additional savings"
                  highlight
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <ResultCard
                  title="Depreciable Basis"
                  value={formatCurrency(results.depreciableBasis)}
                  subtitle="Purchase price minus land"
                />
                <ResultCard
                  title="Bonus Depreciation"
                  value={formatCurrency(results.bonusDepreciation)}
                  subtitle={`${bonusDepreciationPercent}% on eligible assets`}
                />
              </div>
            </div>

            {/* Cost Allocation */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Cost Allocation</h2>

              <AllocationBar
                label="Personal Property (5/7 Year)"
                percent={results.allocations.personalProperty.percent}
                value={results.allocations.personalProperty.value}
                color="bg-blue-500"
              />
              <AllocationBar
                label="Land Improvements (15 Year)"
                percent={results.allocations.landImprovements.percent}
                value={results.allocations.landImprovements.value}
                color="bg-purple-500"
              />
              <AllocationBar
                label={`Building (${isResidential ? '27.5' : '39'} Year)`}
                percent={results.allocations.building.percent}
                value={results.allocations.building.value}
                color="bg-gray-400"
              />
            </div>

            {/* First Year Comparison */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">First Year Depreciation Comparison</h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Without Cost Segregation</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(results.firstYear.withoutCostSeg)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-gray-600">With Cost Segregation</span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(results.firstYear.withCostSeg)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <span className="font-medium text-blue-800">Additional Depreciation</span>
                  <span className="font-bold text-blue-600">
                    {formatCurrency(results.firstYear.additionalDepreciation)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Year Projection Table */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">5-Year Depreciation Projection</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Year</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">With Cost Seg</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Without Cost Seg</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Additional Depreciation</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Tax Savings</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Cumulative Savings</th>
                </tr>
              </thead>
              <tbody>
                {results.fiveYearProjection.map((yearData) => (
                  <tr key={yearData.year} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{yearData.year}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(yearData.withCostSeg)}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(yearData.withoutCostSeg)}</td>
                    <td className="py-3 px-4 text-right text-blue-600">
                      {formatCurrency(yearData.additionalDepreciation)}
                    </td>
                    <td className="py-3 px-4 text-right text-green-600 font-medium">
                      {formatCurrency(yearData.taxSavings)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-green-700">
                      {formatCurrency(yearData.cumulativeTaxSavings)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-semibold">
                  <td className="py-3 px-4">Total</td>
                  <td className="py-3 px-4 text-right">
                    {formatCurrency(results.fiveYearProjection[4]?.cumulativeWithCostSeg || 0)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {formatCurrency(results.fiveYearProjection[4]?.cumulativeWithoutCostSeg || 0)}
                  </td>
                  <td className="py-3 px-4 text-right text-blue-600">
                    {formatCurrency(
                      (results.fiveYearProjection[4]?.cumulativeWithCostSeg || 0) -
                        (results.fiveYearProjection[4]?.cumulativeWithoutCostSeg || 0)
                    )}
                  </td>
                  <td className="py-3 px-4 text-right text-green-600">
                    {formatCurrency(totalFiveYearSavings)}
                  </td>
                  <td className="py-3 px-4 text-right text-green-700">
                    {formatCurrency(results.fiveYearProjection[4]?.cumulativeTaxSavings || 0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>Disclaimer:</strong> This calculator provides estimates for educational purposes only.
            Actual cost segregation results depend on a detailed engineering-based study of your specific
            property. Tax laws and depreciation rates are subject to change. Consult with a qualified
            tax professional and cost segregation specialist before making tax decisions.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Cost Segregation Calculator - Accelerate Your Depreciation Deductions</p>
        </div>
      </div>
    </div>
  );
}
