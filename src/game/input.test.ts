import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acceptsWorldKey} from './input';
const event=(key:string,kind='world',extra={})=>({key,defaultPrevented:false,altKey:false,ctrlKey:false,metaKey:false,target:{closest:(selector:string)=>kind==='world'?null:kind==='button'?(selector.includes('button')?{}:null):selector.includes(kind)?{}:null},...extra}) as unknown as KeyboardEvent;
test('world keys respect editing, dialogs, disabled controls, and browser shortcuts',()=>{assert.ok(acceptsWorldKey(event('w'),false));assert.equal(acceptsWorldKey(event('w','input'),false),false);assert.equal(acceptsWorldKey(event('w','[role="dialog"]'),false),false);assert.equal(acceptsWorldKey(event('w'),true),false);assert.equal(acceptsWorldKey(event('w','world',{defaultPrevented:true}),false),false);assert.equal(acceptsWorldKey(event('w','world',{metaKey:true}),false),false);});
test('Enter and Space retain native focused-button activation',()=>{assert.equal(acceptsWorldKey(event('Enter','button'),false),false);assert.equal(acceptsWorldKey(event(' ','button'),false),false);assert.ok(acceptsWorldKey(event('Enter'),false));});
