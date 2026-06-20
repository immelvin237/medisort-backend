/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WasteCategory = 'sharps' | 'infectious' | 'pathological' | 'pharmaceutical' | 'chemical' | 'general';

export interface WasteCategoryMeta {
  key: WasteCategory;
  label: string;
  sub: string;
  color: string;
  bgBg: string;
  borderColor: string;
  icon: string;
  binColor: string;
  colorCode: string;
  protocol: string;
  risk: 'Low' | 'Medium' | 'High' | 'Severe';
  description: string;
}

export interface WasteClassificationResult {
  objectName: string;
  category: WasteCategory;
  confidence: number;
  analysis: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Severe';
  colorCode: string;
  recommendations: string[];
  handlingNotes: string;
}

export interface ClassificationLog extends WasteClassificationResult {
  id: string;
  timestamp: string;
  imageUrl: string;
  facility: string;
  operator: string;
  status: 'Approved' | 'Review Required' | 'Flagged';
  overrideCategory?: WasteCategory;
  notes?: string;
}

export interface User {
  username: string;
  passwordHash: string;
  facility: string;
  operator: string;
}

