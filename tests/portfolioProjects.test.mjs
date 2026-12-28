import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { portfolioProjects } from '../src/components/portfolioProjects.ts';

test('portfolio has all seven unique project previews, including the six showcase assets', () => {
  assert.equal(portfolioProjects.length, 7);
  assert.equal(new Set(portfolioProjects.map(p => p.title)).size, 7);
  assert.equal(new Set(portfolioProjects.map(p => p.externalLink)).size, 7);
  assert.equal(portfolioProjects.filter(p => p.image.endsWith('-showcase.webp')).length, 6);
  for (const project of portfolioProjects) {
    assert.match(project.externalLink, /^https:\/\//);
    assert.ok(project.imageAlt.length > 25);
    assert.ok(statSync(new URL('../public' + project.image, import.meta.url)).size > 0);
  }
});

test('applications are explicitly distinguished from delivered websites', () => {
  assert.deepEqual(portfolioProjects.filter(p => p.category === 'applications').map(p => [p.title, p.status]),
    [['RTOShield', 'Product prototype'], ['CareerVerse AI', 'Product MVP']]);
  assert.equal(portfolioProjects.filter(p => p.category === 'websites').length, 5);
});
