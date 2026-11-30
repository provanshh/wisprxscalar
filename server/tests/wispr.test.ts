import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildWisprBody, MEDICAL_DICTIONARY, wisprLanguages } from '../src/voice/wispr.js';

describe('wisprLanguages', () => {
  it('keeps two languages so code-mixed speech is not forced into one', () => {
    assert.deepEqual(wisprLanguages('hi'), ['hi', 'en']);
    assert.deepEqual(wisprLanguages('en'), ['en', 'hi']);
    assert.deepEqual(wisprLanguages('hi-en'), ['hi', 'en']);
    assert.deepEqual(wisprLanguages('ta-IN'), ['ta', 'en']);
    assert.deepEqual(wisprLanguages(''), ['en', 'hi']);
  });
});

describe('buildWisprBody', () => {
  it('sends audio, languages, AI app type and the medical dictionary', () => {
    const body = buildWisprBody('UklGRg==', 'hi');
    assert.equal(body.audio, 'UklGRg==');
    assert.deepEqual(body.language, ['hi', 'en']);
    assert.equal(body.context.app.type, 'ai');
    assert.equal(body.context.dictionary_context, MEDICAL_DICTIONARY);
    assert.equal('conversation' in body.context, false);
    assert.equal('content_text' in body.context, false);
  });

  it('adds recent conversation (last 8, trimmed) and screen text when given', () => {
    const messages = Array.from({ length: 12 }, (_, i) => ({
      role: (i % 2 ? 'assistant' : 'user') as 'user' | 'assistant',
      content: i === 11 ? 'x'.repeat(900) : `msg ${i}`,
    }));
    messages.push({ role: 'user', content: '   ' });
    const body = buildWisprBody('UklGRg==', 'en', { messages, screen: 'Blood banks near Rohini', surface: 'sos-agent' });
    const convo = (body.context as { conversation?: { id: string; messages: { content: string }[] } }).conversation;
    assert.ok(convo);
    assert.equal(convo.id, 'sos-agent');
    assert.equal(convo.messages.length, 8);
    assert.equal(convo.messages[0].content, 'msg 4');
    assert.equal(convo.messages[7].content.length, 500);
    assert.equal((body.context as { content_text?: string }).content_text, 'Blood banks near Rohini');
    assert.equal(body.context.app.name, 'HelpMe (sos-agent)');
  });
});
