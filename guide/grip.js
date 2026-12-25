/* Grip pictures: your own two hands as you look at them. Dark = back of the hand, light = fingers curling towards you. No dependencies. */
(()=>{
const K='#0f1626',B='#4a86cf',P='#a9cdf5',S='#8f98ab',R='#c9a46a',st=`stroke="${K}" stroke-width="1.3" stroke-linejoin="round"`;
const r=(x,y,w,h,q,f,s=st)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${s}/>`;
const arm=x=>r(x-4.5,21,9,17,3,B),bar=(a=1,b=79)=>r(a,12.5,b-a,5,2.5,S);
// d: +1 when the thumb points right
const over=(x,d)=>arm(x)+r(d>0?x+4:x-10,18,6,4.4,2.2,B)+r(x-7.5,9,15,16,5,B)+[-3.7,0,3.7].map(k=>`<path d="M${x+k} 10v5" stroke="${K}" stroke-width="1.1"/>`).join('');
const under=(x,d)=>arm(x)+r(x-7.5,14,15,12,5,B)+[0,1,2,3].map(i=>r(x-7.6+i*3.8,8.5,3.8,11,1.9,P)).join('')+r(d>0?x+5:x-11,11,6,4.4,2.2,P);
const fist=(x,d)=>`<g transform="translate(${x} 0) scale(${d} 1)">${r(3,16,14,9,3,B)}${r(-5.5,10,12,17,4.5,B)}${[0,1,2,3].map(i=>r(-6.5,10.4+i*4,8.5,4,2,P)).join('')}${r(-3,6.5,9,4.6,2.3,B)}</g>`;   // palms facing each other: thumbs on top, fingers wrapped
// flat on the floor or a bench, fingers pointing away from you, thumb towards the middle (d: +1 when the thumb points right)
const flat=(x,d,turn=0)=>`<g transform="translate(${x} 0) rotate(${turn} 0 24)">${r(-4,24,8,14,3,B)}${[0,1,2,3].map(i=>r(-7.2+i*3.7,[7,4.5,5,8][d>0?i:3-i],3.6,14,1.8,B)).join('')}${r(-7.4,15,14.8,11,4,B)}<g transform="rotate(${d*48} ${d*5} 21)">${r(d*7-2,11.5,4,10,2,B)}</g></g>`;
const bell=x=>r(x-15,9,5,12,1.5,S)+r(x+10,9,5,12,1.5,S)+r(x-12,12.8,24,4.4,1.5,S);
const D={
 floor:flat(23,1)+flat(57,-1),
 diamond:flat(25,1,24)+flat(55,-1,-24),
 dbs:bell(20)+over(20,1)+bell(60)+over(60,-1),
 one:r(37.5,3,5,31,2.5,S)+fist(40,1),
 ropeover:`<path d="M40 1L20 15M40 1L60 15" fill="none" stroke="${R}" stroke-width="4" stroke-linecap="round"/>`+over(20,1)+over(60,-1),
 ez:`<path d="M1 15H9L20 11.5L31 17L40 13L49 17L60 11.5L71 15H79" fill="none" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M1 15H9L20 11.5L31 17L40 13L49 17L60 11.5L71 15H79" fill="none" stroke="${S}" stroke-width="3.6" stroke-linejoin="round"/>`+`<g transform="rotate(14 24 14)">${under(24,-1)}</g><g transform="rotate(-14 56 14)">${under(56,1)}</g>`,
 dbu:bell(20)+under(20,-1)+bell(60)+under(60,1),
 oneu:bell(40)+under(40,1),
 sides:r(15.5,3,5,31,2.5,S)+r(59.5,3,5,31,2.5,S)+fist(18,-1)+fist(62,1),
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
set('over','Overhand, just wider than shoulders. Palms face away from you.','Pull-Up','Assisted Pull-Up');
set('over','Overhand, about shoulder width, thumbs wrapped. Palms face away.','Dead Hang');
set('over','Overhand, shoulder width. Palms face down as the bar comes down.','Straight-Arm Pulldown');
set('under','Underhand, about shoulder width. Palms face you.','Chin-Up');
set('neutral','Neutral. Palms face each other on the close handle.','Close-Grip Lat Pulldown');
set('rope','Neutral. One rope end in each hand, palms face each other.','Cable Pull-Through');
set('bell','Overhand, both hands side by side on one handle.','Kettlebell Swing');
set('cup','Cupped. Palms under the top end of the dumbbell.','Goblet Squat');
set('over','Overhand, about one and a half shoulder widths. Thumbs round the bar.','Barbell Bench Press','Incline Barbell Bench Press','Decline Bench Press','Smith Machine Bench Press');
set('over','Overhand, about shoulder width. Thumbs round the bar.','Close-Grip Bench Press');
set('dbs','Palms forward, towards your feet. Thumbs round the handles.','Dumbbell Bench Press','Incline Dumbbell Press');
set('over','Overhand, wrists straight. Palms face away from you.','Chest Press Machine');
set('floor','Hands flat, about shoulder width, fingers forward.','Push-Up');
set('diamond','Thumbs and index fingers touching, under your chest.','Diamond Push-Up');
set('sides','Neutral. Palms face each other, one bar in each hand.','Chest Dips','Triceps Dips');
set('floor','Palms on the bench edge beside your hips, fingers forward.','Bench Dips');
set('over','Overhand, just outside your shoulders. Thumbs round the bar.','Overhead Press','Push Press');
set('dbs','Palms face forward, thumbs round the handles.','Dumbbell Shoulder Press');
set('sides','Start with palms facing you, finish with palms facing forward.','Arnold Press');
set('over','Overhand, wrists straight, thumbs wrapped.','Machine Shoulder Press');
set('sides','Palms face your thighs, thumbs level or slightly up.','Lateral Raise');
set('one','One handle, far hand. Thumb level or slightly up.','Cable Lateral Raise');
set('dbs','Palms face your thighs, then the floor.','Front Raise');
set('over','Overhand, shoulder width or a little wider.','Upright Row');
set('over','Overhand, just outside your thighs.','Barbell Shrug','Barbell Row');
set('sides','Neutral. Palms face your sides.','Dumbbell Shrug');
set('over','Overhand, just wider than shoulders.','Pendlay Row');
set('one','Neutral. Palm faces your body.','Dumbbell Row');
set('neutral','Neutral. Palms face each other on the close handle.','T-Bar Row','Seated Cable Row');
set('sides','Neutral. Palms face each other.','Chest-Supported Row','Rear Delt Fly','Reverse Pec Deck');
set('over','Overhand, about shoulder width.','Machine Row');
set('over','Overhand, a little wider than shoulders.','Inverted Row');
set('ropeover','Overhand. One rope end in each hand, palms down.','Face Pull');
/* wave 3 */
set('sides','Neutral. Palms face your sides, one dumbbell in each hand.','Bulgarian Split Squat','Walking Lunge','Reverse Lunge','Step-Up');
set('sides','Neutral. Palms face each other over your chest.','Dumbbell Fly','Incline Dumbbell Fly');
set('sides','One handle in each hand, palms face each other as they meet.','Cable Crossover');
set('sides','One handle in each hand, palms up as they rise.','Low-to-High Cable Fly');
set('rope','Neutral. One rope end in each hand, thumbs up.','Triceps Pushdown (Rope)','Overhead Cable Extension','Rope Hammer Curl');
set('over','Overhand, about shoulder width.','Triceps Pushdown (Bar)');
set('over','Overhand, about shoulder width, thumbs round the bar.','Skull Crusher');
set('cup','Both palms flat under the top plate, thumbs round the handle.','Overhead Dumbbell Extension');
set('one','Neutral. Palm faces your body.','Triceps Kickback');
set('under','Underhand, about shoulder width.','Barbell Curl','Cable Curl','Preacher Curl');
set('ez','Underhand on the angled parts, palms tilted slightly in.','EZ-Bar Curl');
set('dbu','Palms up, thumbs round the handles.','Dumbbell Curl','Incline Dumbbell Curl');
set('sides','Neutral. Palms face each other the whole way.','Hammer Curl');
set('oneu','Palm up, one dumbbell.','Concentration Curl');
set('oneu','Palm up, one cable handle.','Bayesian Cable Curl');
set('over','Overhand, about shoulder width. Palms face down.','Reverse Curl');
set('under','Palms up, hands just inside shoulder width.','Wrist Curl');
set('over','Palms down, hands just inside shoulder width.','Reverse Wrist Curl');
/* wave 4 */
set('sides','One rope end in each hand, held still beside your head.','Cable Crunch');
set('over','Overhand, about shoulder width, thumbs wrapped.','Hanging Leg Raise','Hanging Knee Raise');
set('over','Overhand, one hand each side of the wheel, wrists straight.','Ab Wheel Rollout');
set('one','Both hands on one handle, one over the other.','Pallof Press','Cable Woodchop');
set('floor','Hands flat, about shoulder width, fingers forward.','Mountain Climbers');
set('over','Overhand, just outside your legs. Hook grip: thumb under your fingers.','Power Clean');
set('over','Overhand and very wide. Hook grip: thumb under your fingers.','Snatch');
set('over','Just outside your shoulders, fingertips under the bar.','Thruster');
set('one','One hand. Handle deep in your palm, wrist straight.','Turkish Get-Up');
set('sides','One hand on each pole, thumbs up.','Sled Push');
set('sides','Neutral. Palms face your thighs, handles held in the middle.',"Farmer's Carry");
set('floor','Hands flat, shoulder width, fingers forward.','Burpees');
set('over','Light grip, elbows soft, wrists straight.','Stationary Bike');
set('over','Overhand, about shoulder width, fingers hooked, wrists flat.','Rowing Machine');
set('sides','One hand on each handle, light grip.','Elliptical');
set('sides','Fingertips on the rails, no leaning.','Stair Climber');
set('sides','One handle in each hand, by your hips. Turn from the wrists.','Jump Rope');
set('sides','One rope end in each hand, palms facing in.','Battle Ropes');
globalThis.GRIP={for:n=>G[n],svg:k=>`<svg viewBox="0 0 80 38" aria-hidden="true">${D[k]}</svg>`,kinds:Object.keys(D),names:Object.keys(G)};
})();
