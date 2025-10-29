import { Action, ActionCategory } from '../types';
import { CATEGORY_COLORS, CATEGORY_COMBINATION_COLORS, COMPLETED_COLOR } from '../constants';

const hexToRgb = (hex: string): [number, number, number] | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16),
  ] : null;
};

const rgbToHex = (r: number, g: number, b: number): string => 
  `#${[r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('')}`;

const mixColors = (colors: string[]): string => {
  const rgbColors = colors.map(hexToRgb).filter(c => c !== null) as [number, number, number][];
  if (rgbColors.length === 0) return '#cccccc'; // default grey
  if (rgbColors.length === 1) return colors[0];

  const mixedRgb = rgbColors.reduce((acc, color) => {
    acc[0] += color[0];
    acc[1] += color[1];
    acc[2] += color[2];
    return acc;
  }, [0, 0, 0]).map(c => c / rgbColors.length);

  return rgbToHex(mixedRgb[0], mixedRgb[1], mixedRgb[2]);
};

// Simple hash function for variation
const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return hash;
};

const varyColor = (hex: string, seed: string): string => {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;

    const hash = simpleHash(seed);
    // Vary lightness slightly. A value between -15 and 15.
    const variation = (hash % 31) - 15;
    
    const newRgb = rgb.map(c => {
        let newC = c + variation;
        if (newC > 255) newC = 255;
        if (newC < 0) newC = 0;
        return newC;
    }) as [number, number, number];

    return rgbToHex(...newRgb);
};


export const getActionColor = (action: Action, isCompleted: boolean): string => {
  if (isCompleted) {
    return COMPLETED_COLOR;
  }
  
  if (!action.categories || action.categories.length === 0) {
      return '#cccccc';
  }

  const categoryKeys = [...action.categories].sort() as ActionCategory[];

  // Check for multi-category actions and use predefined combination colors
  if (categoryKeys.length > 1) {
    const combinationKey = categoryKeys.join('_');
    if (CATEGORY_COMBINATION_COLORS[combinationKey]) {
      return varyColor(CATEGORY_COMBINATION_COLORS[combinationKey], action.id);
    }
  }
  
  // Fallback for single categories or undefined combinations
  const baseColors = categoryKeys.map(cat => CATEGORY_COLORS[cat] || '#cccccc');
  const mixedColor = mixColors(baseColors);

  return varyColor(mixedColor, action.id);
};