import test from 'node:test';
import assert from 'node:assert/strict';
import {
  determineStatusType,
  sortPredictions,
  isLowConfidence,
  formatPercentage,
  HEALTHY_KEYWORDS,
  DANGER_KEYWORDS,
  MODEL_URL,
  LOW_CONFIDENCE_THRESHOLD,
} from './classifier';

test('MODEL_URL is configured with hosted link and trailing slash', () => {
  assert.equal(MODEL_URL, 'https://teachablemachine.withgoogle.com/models/TiYAYFStE/');
  assert.equal(MODEL_URL.endsWith('/'), true);
});

test('determineStatusType correctly classifies healthy variations', () => {
  assert.equal(determineStatusType('Healthy Coral'), 'healthy');
  assert.equal(determineStatusType('normal'), 'healthy');
  assert.equal(determineStatusType('Thriving Reef'), 'healthy');
});

test('determineStatusType correctly classifies bleached and damaged variations', () => {
  assert.equal(determineStatusType('Bleached Coral'), 'danger');
  assert.equal(determineStatusType('bleaching stage 2'), 'danger');
  assert.equal(determineStatusType('Diseased Branch'), 'danger');
  assert.equal(determineStatusType('dead coral'), 'danger');
  assert.equal(determineStatusType('damaged reef tissue'), 'danger');
});

test('determineStatusType returns warning for unknown classes', () => {
  assert.equal(determineStatusType('Sea Turtle'), 'warning');
  assert.equal(determineStatusType('Algae 01'), 'warning');
  assert.equal(determineStatusType('Unknown Subject'), 'warning');
});

test('sortPredictions orders items strictly by probability descending', () => {
  const unsorted = [
    { className: 'Bleached', probability: 0.15 },
    { className: 'Healthy', probability: 0.85 },
    { className: 'Other', probability: 0.05 },
  ];
  const sorted = sortPredictions(unsorted);
  assert.equal(sorted[0].className, 'Healthy');
  assert.equal(sorted[0].probability, 0.85);
  assert.equal(sorted[1].className, 'Bleached');
  assert.equal(sorted[2].className, 'Other');
});

test('isLowConfidence flags values strictly below 0.60', () => {
  assert.equal(isLowConfidence(0.59), true);
  assert.equal(isLowConfidence(0.40), true);
  assert.equal(isLowConfidence(0.60), false);
  assert.equal(isLowConfidence(0.95), false);
  assert.equal(LOW_CONFIDENCE_THRESHOLD, 0.60);
});

test('formatPercentage converts decimals to rounded percentages', () => {
  assert.equal(formatPercentage(0.854), '85%');
  assert.equal(formatPercentage(0.856), '86%');
  assert.equal(formatPercentage(1.0), '100%');
  assert.equal(formatPercentage(0.0), '0%');
});
