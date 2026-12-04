import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arrivalProgress,invitationChance,roomGoals,VISITOR_INTERVAL} from './progress';
import {adopt,initialSave,newSession,parseSave,reconcile,start} from './state';

test('the visitor countdown points to the next milestone within the current focus session',()=>{
  const save=initialSave();
  assert.equal(arrivalProgress(newSession(save,'focus',600).session,300),undefined);
  assert.equal(arrivalProgress(newSession(save,'break',1800).session,300),undefined);
  let active=start(newSession(save,'focus',2*VISITOR_INTERVAL),1000);
  assert.deepEqual(arrivalProgress(active.session,450),{untilNext:450,fraction:0.5});
  active=reconcile(active,901000);
  assert.deepEqual(arrivalProgress(active.session,900),{untilNext:900,fraction:0});
  const complete=reconcile(active,1801000);
  assert.equal(arrivalProgress(complete.session,1800),undefined);
});

test('recaps preserve actual visitor counts and new discoveries across a save and adoption',()=>{
  const save=initialSave();
  assert.deepEqual(roomGoals(save,'sunroom').map(goal=>goal.value),[0,0,0]);
  const running=start(newSession(save,'focus',3*VISITOR_INTERVAL),1000);
  const finished=reconcile(running,2701000);
  assert.deepEqual(finished.session.discoveries,['cat','dog','hamster']);
  assert.equal(finished.session.visitorsMet,3);
  assert.deepEqual(roomGoals(finished,'sunroom').map(goal=>goal.value),[1,3,0]);
  assert.deepEqual(roomGoals(finished,'garden').map(goal=>goal.value),[0,0,0]);

  const guest=finished.rooms.sunroom.visitors[0];
  const adopted=adopt(finished,guest.id,guest.name,()=>0);
  const restored=parseSave(JSON.stringify(adopted.save));
  assert.equal(restored.rooms.sunroom.visitors.length,0);
  assert.equal(restored.session.visitorsMet,3);
  assert.deepEqual(restored.session.discoveries,finished.session.discoveries);
  assert.deepEqual(roomGoals(restored,'sunroom').map(goal=>goal.value),[1,3,1]);
  assert.equal(newSession(restored,'break',300).session.visitorsMet,undefined);

  save.discovered=['cat'];
  const repeat=reconcile(start(newSession(save,'focus',VISITOR_INTERVAL),1000),901000);
  assert.deepEqual(repeat.session.discoveries,[]);
  assert.equal(repeat.session.visitorsMet,1);
});

test('the invitation chance starts at 70 percent and tops out at 95 percent',()=>{
  assert.equal(invitationChance({affection:0}),0.7);
  assert.equal(invitationChance({affection:3}),0.85);
  assert.equal(invitationChance({affection:5}),0.95);
});
