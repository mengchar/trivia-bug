import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isMatch, normalize } from './match.js';

const q = (a, alts = []) => ({ a, alts });

test('case, accents, articles', () => {
  assert.ok(isMatch('the beatles', q('The Beatles')));
  assert.ok(isMatch('GABRIEL GARCIA MARQUEZ', q('Gabriel García Márquez')));
  assert.ok(isMatch('marquez', q('Gabriel García Márquez', ['marquez'])));
});

test('small typos are forgiven on longer answers', () => {
  assert.ok(isMatch('Ouagadugou', q('Ouagadougou')));
  assert.ok(isMatch('Michaelangelo', q('Michelangelo')));
  assert.ok(isMatch('Canbera', q('Canberra')));
});

test('short answers and numbers are exact', () => {
  assert.ok(!isMatch('Ag', q('Au')));
  assert.ok(!isMatch('1968', q('1969')));
  assert.ok(isMatch('eleven', q('11')));
  assert.ok(isMatch('42,2', q('42.2')));
  assert.ok(!isMatch('422', q('42.2')));
});

test('hyphens and spaces are equivalent', () => {
  assert.ok(isMatch('tim berners lee', q('Tim Berners-Lee')));
});

test('empty input never matches', () => {
  assert.ok(!isMatch('   ', q('Mars')));
  assert.equal(normalize('  The   Nile! '), 'nile');
});
