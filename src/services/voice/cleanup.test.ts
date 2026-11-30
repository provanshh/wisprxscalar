// Run with: npm test   (Node's built-in test runner; Node 22.6+ runs TypeScript directly)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cleanTranscript } from './cleanup.ts';

const clean = (s: string) => cleanTranscript(s).text;

describe('cleanTranscript: self-corrections', () => {
  it('replaces a corrected locality, with punctuation (the demo sentence)', () => {
    const r = cleanTranscript('B positive blood chahiye, um, do units, Rohini mein, nahi nahi, Pitampura');
    assert.equal(r.text, 'B positive blood chahiye, do units, Pitampura mein');
    assert.deepEqual(r.fillers, ['um']);
    assert.deepEqual(r.corrections, [{ from: 'Rohini', to: 'Pitampura' }]);
    assert.equal(r.changed, true);
  });

  it('works without punctuation, as browser recognition returns it', () => {
    assert.equal(
      clean('B positive blood chahiye um do units Rohini mein nahi nahi Pitampura'),
      'B positive blood chahiye do units Pitampura mein',
    );
  });

  it('replaces a corrected blood group', () => {
    assert.equal(clean('mujhe B positive nahi nahi O negative blood chahiye'), 'mujhe O negative blood chahiye');
    assert.equal(clean('need AB+ no wait O- blood'), 'need O- blood');
  });

  it('replaces a corrected number without repeating the unit', () => {
    assert.equal(clean('do units, no wait, teen units chahiye'), 'teen units chahiye');
    assert.equal(clean('I need two units I mean three units'), 'I need three units');
  });

  it('uses a shared word to replace a multi-word name', () => {
    assert.equal(clean('Saroj hospital nahi nahi AIIMS hospital le chalo'), 'AIIMS hospital le chalo');
  });

  it('handles a single "nahi," set off by a comma', () => {
    assert.equal(clean('mujhe ambulance nahi, doctor chahiye'), 'mujhe doctor chahiye');
  });

  it('keeps a split place name together in a comma phrase', () => {
    assert.equal(clean('blood chahiye, Rohini mein, nahi nahi, Pitam Pura'), 'blood chahiye, Pitam Pura mein');
  });

  it('works in Devanagari', () => {
    assert.equal(
      clean('मुझे रोहिणी में नहीं नहीं पीतमपुरा में अस्पताल चाहिए'),
      'मुझे पीतमपुरा में अस्पताल चाहिए',
    );
  });
});

describe('cleanTranscript: fillers and stutters', () => {
  it('drops fillers anywhere and leading "matlab"', () => {
    const r = cleanTranscript('Um, matlab, Papa ko chest pain ho raha hai');
    assert.equal(r.text, 'Papa ko chest pain ho raha hai');
    assert.deepEqual(r.fillers, ['Um', 'matlab']);
  });

  it('drops "you know" and hesitation sounds mid-sentence', () => {
    assert.equal(clean('he is, you know, uh, not breathing properly'), 'he is, not breathing properly');
  });

  it('collapses stutters', () => {
    assert.equal(clean('mujhe mujhe blood chahiye'), 'mujhe blood chahiye');
  });

  it('drops an opening "no no" or "sorry" with nothing to correct', () => {
    assert.equal(clean('No no, I am fine'), 'I am fine');
    assert.equal(clean('Sorry, mujhe blood chahiye'), 'Mujhe blood chahiye');
  });
});

describe('cleanTranscript: leaves normal speech alone', () => {
  for (const s of [
    'mujhe ambulance nahi chahiye',
    'Papa ko chest pain ho raha hai',
    'Nearest pharmacy open now',
    'I need blood, no rush',
    "I'm sorry for the trouble",
    'मुझे पास का अस्पताल दिखाओ',
    'Accident ho gaya, sir pe chot hai',
    'so',
  ]) {
    it(JSON.stringify(s), () => {
      const r = cleanTranscript(s);
      assert.equal(r.text, s);
      assert.equal(r.changed, false);
    });
  }
});
