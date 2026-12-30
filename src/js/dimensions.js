import { round } from './utils.js';
export function scaledWidth(height, ratio, factor) { return round(height * ratio * factor, 3); }
export function proportionalHeight(width, ratio) { return round(width / ratio, 3); }
