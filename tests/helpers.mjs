import {tsImport} from 'tsx/esm/api';
import assert from 'node:assert/strict';
export const {rooms,findPath}=await tsImport('../src/game/rooms.ts',import.meta.url);
export const {initialSave,visitor,parseSave,newSession,start}=await tsImport('../src/game/state.ts',import.meta.url);
export const URL='http://127.0.0.1:4173/';
export const readSave=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('little-pause:save:v1')));
export const playerAt=async page=>{const el=page.locator('.room-canvas');return {x:Number(await el.getAttribute('data-player-x')),y:Number(await el.getAttribute('data-player-y'))};};
export async function walkTo(page,target){
 const save=await readSave(page),room=rooms.get(save.currentRoomId),from=await playerAt(page);
 const exitBlocks=room.exits.map(e=>({id:e.id,kind:'desk',x:e.at.x,y:e.at.y,w:1,h:1,solid:true}));
 const path=findPath(room,from,target,[...save.rooms[room.id].furniture,...exitBlocks]);assert.ok(path.length||from.x===target.x&&from.y===target.y,`path to ${target.x},${target.y} in ${room.id}`);
 let previous=from;for(const p of path){await page.keyboard.press(p.x>previous.x?'ArrowRight':p.x<previous.x?'ArrowLeft':p.y>previous.y?'ArrowDown':'ArrowUp');await page.waitForTimeout(170);assert.deepEqual(await playerAt(page),p);previous=p;}
}
export async function openTimer(page){await page.getByRole('button',{name:'Start Focus',exact:true}).click();
 await page.getByRole('button',{name:'Custom',exact:true}).click();
 await page.getByRole('spinbutton',{name:'Hours',exact:true}).waitFor();}
export function fixture(roomId='sunroom',species=[],position){
 const save=initialSave(),room=rooms.get(roomId);save.profile={characterId:'fern',name:'Gardener'};save.currentRoomId=roomId;save.rooms[roomId]={furniture:structuredClone(room.furniture),visitors:[],lastVisitedAt:0};
 save.kittens=species.map((kind,i)=>({...visitor(roomId,i,kind),adopted:true}));
 save.player=position??Object.values(room.entrances)[0];return parseSave(JSON.stringify(save));
}
export async function seed(context,save){await context.addInitScript(save=>{if(!localStorage.getItem('little-pause:save:v1'))localStorage.setItem('little-pause:save:v1',JSON.stringify(save));},save);}

export async function completeProfile(page){await page.locator('.character-screen,.room-canvas').first().waitFor();if(await page.getByRole('heading',{name:'Your character',exact:true}).count()){await page.getByRole('button',{name:/^Choose Fern:/}).click();await page.getByRole('textbox',{name:'Your name',exact:true}).fill('Gardener');await page.getByRole('button',{name:'Begin',exact:true}).click();}}
