// Run: node test.js
const assert = require('assert'), fs = require('fs');
const src = fs.readFileSync(__dirname + '/index.html', 'utf8').split('/*LOGIC-START*/')[1].split('/*LOGIC-END*/')[0];
const L = new Function(src + 'return {load,demo,view,reconcile,nextStep,isReady,isUrgent,isAtRisk,reportProblem,supportReply,confirmFix,intakeError}')();
const now = new Date(2026, 11, 26, 12).getTime();
const get = n => L.load(L.demo(n, now), now).state;
const st = (s, id) => L.view(s).find(x => x.id === id).status;
let failed = 0;
const test = (name, fn) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); } };

test('intake validation', () => {
  const i = { name: 'A', fleet: 2, turo: true, direct: false, date: '2027-01-05' };
  assert.equal(L.intakeError(i), '');
  for (const bad of [{ name: ' ' }, { fleet: 0 }, { fleet: 1.5 }, { turo: false }, { date: '2027-02-30' }]) assert(L.intakeError({ ...i, ...bad }));
});
test('checklist depends on channel', () => {
  const s = get('half'); assert.equal(L.view(s).length, 7);
  s.intake.direct = false; assert.equal(L.view(s).length, 4);
});
test('locks and names missing steps', () => assert(L.view(get('half')).find(x => x.id === 'test').missing.includes('Set pricing')));
test('resume and skip', () => {
  assert.equal(get('half').open, 'pricing'); assert.equal(get('half').draft.pricing.daily, '5');
  const s = get('skip'); assert.equal(st(s, 'pricing'), 'skipped'); assert.equal(L.nextStep(s).id, 'agreement');
});
test('deleting vehicles reopens dependents', () => {
  const s = get('deleted');
  assert.equal(st(s, 'vehicles'), 'reopened'); assert.equal(st(s, 'pricing'), 'locked'); assert.equal(st(s, 'test'), 'locked'); assert(!L.isReady(s));
  s.data.vehicles = ['Car']; L.reconcile(s);
  assert.equal(st(s, 'test'), 'reopened');
});
test('payment pending and rejected', () => {
  for (const p of ['pending', 'rejected']) assert.equal(st(get(p), 'payments'), p);
  assert.equal(L.nextStep(get('pending')).id, 'payments'); // only step that can unlock the test
});
test('urgent today and past', () => {
  const s = get('urgent'); assert(L.isUrgent(s, now)); assert(L.isUrgent(s, now + 3 * 864e5));
  assert(!L.isUrgent(get('half'), now)); assert(!L.isUrgent(get('ready'), now + 30 * 864e5));
});
test('at risk after 2 days', () => {
  assert(L.isAtRisk(get('idle'), now)); const s = get('half');
  assert(!L.isAtRisk(s, now + 2 * 864e5 - 1)); assert(L.isAtRisk(s, now + 2 * 864e5));
});
test('duplicate ticket updates, then reopen and escalate', () => {
  const s = get('duplicate');
  const r = L.reportProblem(s, 'pricing', 'The price will not save', now);
  assert(r.updated); assert.equal(s.tickets.length, 1); assert.equal(r.ticket.status, 'Waiting on operator');
  L.confirmFix(r.ticket, false); assert.equal(r.ticket.status, 'Open'); assert(r.ticket.escalated);
  L.reportProblem(s, 'pricing', 'The price still fails', now); assert.equal(r.ticket.status, 'Open');
  L.supportReply(r.ticket, 'Refresh and retry'); L.confirmFix(r.ticket, true); assert.equal(r.ticket.status, 'Resolved');
});
test('unknown problem opens a ticket with context', () => {
  const r = L.reportProblem(get('half'), 'test', 'Strange blank page', now);
  assert.equal(r.ticket.status, 'Open'); assert(r.ticket.context.includes('Demo Rentals'));
  assert(L.reportProblem(get('half'), 'test', 'x', now).error);
});
test('ready only when all pass', () => { const s = get('ready'); assert(L.isReady(s)); s.data.payments.status = 'rejected'; assert(!L.isReady(s)); });
test('damaged data', () => {
  for (const raw of ['{broken', 'null', '{}', '{"v":1}']) { const r = L.load(raw, now); assert(r.error); assert.equal(r.state.intake, null); }
  assert.equal(L.load(null, now).error, '');
});
console.log(failed ? failed + ' failed' : 'All tests passed');
process.exitCode = failed ? 1 : 0;
