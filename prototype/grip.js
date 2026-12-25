/* Grip pictures: your own two hands as you look at them. Dark = back of the hand, light = fingers curling towards you. No dependencies. */
(()=>{
const K='#0f1626',B='#4a86cf',P='#a9cdf5',S='#8f98ab',R='#c9a46a',st=`stroke="${K}" stroke-width="1.3" stroke-linejoin="round"`;
const r=(x,y,w,h,q,f,s=st)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${s}/>`;
const arm=x=>r(x-4.5,21,9,17,3,B),bar=(a=1,b=79)=>r(a,12.5,b-a,5,2.5,S);
// d: +1 when the thumb points right
const over=(x,d)=>arm(x)+r(d>0?x+4:x-10,18,6,4.4,2.2,B)+r(x-7.5,9,15,16,5,B)+[-3.7,0,3.7].map(k=>`<path d="M${x+k} 10v5" stroke="${K}" stroke-width="1.1"/>`).join('');
const under=(x,d)=>arm(x)+r(x-7.5,14,15,12,5,B)+[0,1,2,3].map(i=>r(x-7.6+i*3.8,8.5,3.8,11,1.9,P)).join('')+r(d>0?x+5:x-11,11,6,4.4,2.2,P);
const fist=(x,d)=>`<g transform="translate(${x} 0) scale(${d} 1)">${r(3,16,14,9,3,B)}${r(-5.5,10,12,17,4.5,B)}${[0,1,2,3].map(i=>r(-6.5,10.4+i*4,8.5,4,2,P)).join('')}${r(-3,6.5,9,4.6,2.3,B)}</g>`;   // palms facing each other: thumbs on top, fingers wrapped
const D={
 over:bar()+over(24,1)+over(56,-1),
 under:bar()+under(24,-1)+under(56,1),
 mixed:bar()+over(24,1)+under(56,1),
 straps:bar()+[[19,1],[61,-1]].map(([x,d])=>over(x,d)+[0,1,2].map(i=>r(d>0?x+9+i*3.6:x-12.6-i*3.6,11,3.6,8,1.2,R)).join('')+`<path d="M${x+d*9} 18L${x+d*4} 27" stroke="${K}" stroke-width="5"/><path d="M${x+d*9} 18L${x+d*4} 27" stroke="${R}" stroke-width="2.8"/>`+r(x-5.5,25.5,11,5,1.6,R)).join(''),
 neutral:`<path d="M27 5h26" stroke="${S}" stroke-width="4" stroke-linecap="round"/>`+r(24.5,3,5,29,2.5,S)+r(50.5,3,5,29,2.5,S)+fist(27,-1)+fist(53,1),
 rope:`<path d="M40 2L29 9V34M40 2L51 9V34" fill="none" stroke="${R}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`+fist(29,-1)+fist(51,1),
 bell:`<path d="M20 30V18Q20 12.5 26 12.5H54Q60 12.5 60 18V30" fill="none" stroke="${S}" stroke-width="5"/>`+over(32,1)+over(48,-1),
 cup:r(22,4,36,9,3,S)+r(36,13,8,20,2,S)+[[-1,30],[1,50]].map(([d,x])=>`<g transform="translate(${x} 0) scale(${d} 1)">${r(-1,20,9,17,3,B)}${r(-9,13,17,9,4,P)}${r(5,7,5,11,2.5,P)}</g>`).join('')
};
const G={};const set=(k,t,...n)=>n.forEach(x=>G[x]=[k,t]);
set('over','Overhand, just outside legs.','Deadlift','Romanian Deadlift','Stiff-Leg Deadlift','Rack Pull');
set('over','Overhand, hands inside knees.','Sumo Deadlift');
set('over','Overhand, a bit wider than shoulders. Palms face away from you.','Lat Pulldown');
set('over','Overhand, just wider than shoulders. Palms face away from you.','Pull-Up');
set('over','Overhand, about shoulder width, thumbs wrapped. Palms face away.','Dead Hang');
set('over','Overhand, shoulder width. Palms face down as the bar comes down.','Straight-Arm Pulldown');
set('under','Underhand, about shoulder width. Palms face you.','Chin-Up');
set('neutral','Neutral. Palms face each other on the close handle.','Close-Grip Lat Pulldown');
set('rope','Neutral. One rope end in each hand, palms face each other.','Cable Pull-Through');
set('bell','Overhand, both hands side by side on one handle.','Kettlebell Swing');
set('cup','Cupped. Palms under the top end of the dumbbell.','Goblet Squat');
globalThis.GRIP={for:n=>G[n],svg:k=>`<svg viewBox="0 0 80 38" aria-hidden="true">${D[k]}</svg>`,kinds:Object.keys(D),names:Object.keys(G)};
})();
