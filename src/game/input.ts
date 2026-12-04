export function acceptsWorldKey(event:KeyboardEvent,disabled:boolean){
 const target=event.target as HTMLElement|null;
 if((event.key==='Enter'||event.key===' ')&&target?.closest?.('button,a[href],[role="button"]'))return false;
 return !disabled&&!event.defaultPrevented&&!event.altKey&&!event.ctrlKey&&!event.metaKey&&!target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="dialog"]');
}
