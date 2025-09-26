export type BmiCategory = {
  name: string;
  range: [number, number];
  color: string;
  flex: number;
};

const SCALE_MIN = 14;
const SCALE_MAX = 42;
export const TOTAL_SCALE_RANGE = SCALE_MAX - SCALE_MIN;

export const BMI_CATEGORIES: BmiCategory[] = [
  {
    name: 'Severe Thinness',
    range: [0, 15.9],
    color: 'bg-chart-7',
    flex: 15.9 - SCALE_MIN, // approx 1.9
  },
  {
    name: 'Moderate Thinness',
    range: [16.0, 16.9],
    color: 'bg-chart-6',
    flex: 1,
  },
  {
    name: 'Mild Thinness',
    range: [17.0, 18.4],
    color: 'bg-chart-5',
    flex: 1.5,
  },
  {
    name: 'Normal weight',
    range: [18.5, 24.9],
    color: 'bg-primary',
    flex: 6.5,
  },
  {
    name: 'Overweight',
    range: [25.0, 29.9],
    color: 'bg-chart-4',
    flex: 5,
  },
  {
    name: 'Obesity Class I',
    range: [30.0, 34.9],
    color: 'bg-chart-3',
    flex: 5,
  },
  {
    name: 'Obesity Class II',
    range: [35.0, 39.9],
    color: 'bg-chart-2',
    flex: 5,
  },
  {
    name: 'Obesity Class III',
    range: [40.0, Infinity],
    color: 'bg-chart-1',
    flex: SCALE_MAX - 40, // approx 2
  },
];

export const getBmiCategory = (bmi: number) => {
  return BMI_CATEGORIES.find(cat => bmi >= cat.range[0] && bmi <= cat.range[1]);
};

export const BMI_RANGE_MARKERS = [18.5, 25, 30, 35, 40];
