export const MAX_DURATION=99*3600+59*60+59;
export function timeParts(seconds:number){const n=Math.ceil(Math.max(0,seconds));return {hours:Math.floor(n/3600),minutes:Math.floor(n/60)%60,seconds:n%60};}
export function formatTime(seconds:number){const p=timeParts(seconds);return [p.hours,p.minutes,p.seconds].map(n=>String(n).padStart(2,'0')).join(':');}
