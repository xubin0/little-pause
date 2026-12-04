import assert from 'node:assert/strict';
import test from 'node:test';
import {PETS,PET_SPECIES,lifeStage,nextStageSeconds} from './companions';
import {navigateRoom,roomClock,rooms,walkable} from './rooms';
import {adopt,initialSave,newSession,parseSave,reconcile,sessionDeadline,start,visitor} from './state';

test('focus records and playtime survive reload and are credited once at the original finish time',()=>{
  const save=initialSave();
  const mochi={...visitor('sunroom',0,'cat'),name:'Mochi',adopted:true};
  const nibbles={...visitor('sunroom',1,'hamster'),adopted:true};
  save.kittens=[mochi,nibbles];
  const started=start(newSession(save,'focus',900,mochi.id),1000);
  const finished=reconcile(parseSave(JSON.stringify(started)),1200000);
  assert.equal(finished.kittens[0].playSeconds,900);
  assert.equal(finished.kittens[1].playSeconds,undefined);
  assert.equal(lifeStage(finished.kittens[0]),1);
  assert.equal(nextStageSeconds(finished.kittens[0]),3600);
  assert.deepEqual(finished.history,[{id:started.session.id,completedAt:901000,seconds:900,roomId:'sunroom',playedWith:'Mochi'}]);
  assert.deepEqual(reconcile(parseSave(JSON.stringify(finished)),1800000).history,finished.history);
  const guest=finished.rooms.sunroom.visitors[0];
  const adopted=adopt(finished,guest.id,'Biscuit',()=>0);
  assert.equal(adopted.save.history?.[0].adopted,'Biscuit');
});

test('task labels are optional, persist through reload, and follow the original completion deadline',()=>{
  const initial=initialSave();
  const active=start(newSession(initial,'focus',120,undefined,'  Review lecture notes  '),1000);
  const restored=parseSave(JSON.stringify(active));
  assert.equal(sessionDeadline(restored.session),121000);
  assert.equal(restored.session.taskLabel,'Review lecture notes');
  const completed=reconcile(restored,200000);
  assert.equal(completed.history?.[0].completedAt,121000);
  assert.equal(completed.history?.[0].taskLabel,'Review lecture notes');
  assert.equal(sessionDeadline(completed.session),undefined);
  assert.equal(newSession(completed,'break',30,undefined,'Review').session.taskLabel,undefined);
});

test('cancels and breaks give no growth, while new species discoveries survive visitor cleanup',()=>{
  const save=initialSave();
  const main={...visitor('sunroom'),adopted:true};
  save.kittens=[main];
  save.stats.sessions=2;
  const started=start(newSession(save,'focus',1800,main.id),1000);
  const partial=reconcile(started,901000);
  assert.deepEqual(partial.discovered,['hamster']);
  const cancelled=newSession(partial);
  assert.deepEqual(cancelled.discovered,['hamster']);
  assert.equal(cancelled.history,undefined);
  assert.equal(cancelled.kittens[0].playSeconds,undefined);
  const rested=reconcile(start(newSession(cancelled,'break',60,main.id),1000),61000);
  assert.equal(rested.session.petId,undefined);
  assert.equal(rested.history,undefined);
});

test('every pet follows four life stages with increasing playtime intervals',()=>{
  for(const species of PET_SPECIES){
    const milestones=PETS[species].milestones;
    let previous=0,previousInterval=0;
    for(const [index,milestone] of milestones.entries()){
      assert.ok(milestone-previous>previousInterval,species);
      assert.equal(lifeStage({species,playSeconds:milestone*60-1}),index);
      assert.equal(lifeStage({species,playSeconds:milestone*60}),index+1);
      previousInterval=milestone-previous;
      previous=milestone;
    }
    assert.equal(nextStageSeconds({species,playSeconds:milestones[2]*60}),undefined);
  }
});

test('all seven Sunroom pets arrive, can be adopted, and survive a save reload',()=>{
  const species=['cat','dog','hamster','guinea-pig','ferret','chinchilla','parakeet'];
  let save=initialSave();
  for(const expected of species){
    save=reconcile(start(newSession(save,'focus',900),1000),901000);
    const guest=save.rooms.sunroom.visitors[0];
    assert.equal(guest.species,expected);
    save=parseSave(JSON.stringify(adopt(save,guest.id,guest.name,()=>0).save));
    assert.equal(save.kittens.at(-1)?.species,expected);
  }
  assert.deepEqual(save.discovered,species);
});

test('the Animal Farm cycles all eight species and saves adopted animals in their pasture',()=>{
  const garden=navigateRoom(initialSave(),'garden-door');
  let save=navigateRoom(garden,'animal-farm-gate');
  const farm=['cow','sheep','pig','goat','horse','donkey','alpaca','turkey'];
  for(const species of farm){
    save=reconcile(start(newSession(save,'focus',900),1000),901000);
    const [guest]=save.rooms['animal-farm'].visitors;
    assert.equal(guest.species,species);
    assert.ok(walkable(rooms.get('animal-farm')!,guest.position));
    save=parseSave(JSON.stringify(adopt(save,guest.id,guest.name,()=>0).save));
    assert.equal(save.kittens.at(-1)?.roomId,'animal-farm');
  }
  assert.deepEqual(save.kittens.map(pet=>pet.species),farm);
  assert.deepEqual(save.discovered,farm);
});

test('legacy alarm positions migrate to a reachable spot without resetting the room',()=>{
  const save=initialSave();
  save.rooms.sunroom.furniture.find(f=>f.id==='alarm-clock')!.y=7;
  const restored=parseSave(JSON.stringify(save));
  assert.deepEqual(restored.rooms.sunroom.furniture.find(f=>f.id==='alarm-clock'),roomClock('sunroom'));
  for(const room of rooms.all()){
    const clock=roomClock(room.id);
    assert.ok(!room.exits.some(exit=>exit.at.x===clock.x&&exit.at.y===clock.y));
    assert.ok([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>walkable(room,{x:clock.x+x,y:clock.y+y})));
  }
});
