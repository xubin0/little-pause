import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chooseReaction,escapePath} from './behavior';
import {rooms,walkable} from './rooms';
test('taps have only two independently sampled outcomes',()=>{
 assert.equal(chooseReaction(()=>0),'happy');assert.equal(chooseReaction(()=>.49),'happy');
 assert.equal(chooseReaction(()=>.5),'run');assert.equal(chooseReaction(()=>.999),'run');
 assert.equal(chooseReaction(()=>0),'happy');
});
test('run destinations vary and routes remain reachable without crossing furniture',()=>{
 const room=rooms.get('sunroom')!,start={x:10,y:12};
 const routes=[0,.2,.5,.8,.999].map(value=>escapePath(room,start,room.furniture,()=>value));
 assert.equal(new Set(routes.map(route=>JSON.stringify(route.at(-1)))).size,5);
 for(const route of routes){assert.ok(route.length>=4);let previous=start;for(const point of route){assert.ok(walkable(room,point));assert.equal(Math.abs(point.x-previous.x)+Math.abs(point.y-previous.y),1);previous=point;}}
});
test('a confined animal stays put when no escape is reachable',()=>{
 const room=rooms.get('sunroom')!,start={x:10,y:12};
 const barriers=[{id:'confined',kind:'desk' as const,x:0,y:0,w:20,h:15,solid:true}];
 assert.deepEqual(escapePath(room,start,barriers),[]);
});
