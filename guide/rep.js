/* How each rep plays: h = picture height, t = [ms, key poses travelled through] per phase (same order as the notes),
   v = the two angles [clip, derived view ('' = the clip's own), label, centre x, zoom, how far up from the floor]; clip 'map' = standing muscle view, front or back.
   Zoom .5 shows half as much, twice as big: for small movements.
   w = picture width, 94 unless given. Views 'chest' and 'spine' look square on to the body.
   fade = phases that end standing tall, where the load on the hips and knees drops away.
   thumb = [key pose (.5 = half way from the first to the second), centre x, width, height, which angle (first if left out), how far up from the floor] for the small picture. */
const D=[0,1,2,3,4],U=[4,3,2,1,0],P4=[[900,0],[1900,0,8],[800,8],[1300,8,0]];   // P4: hold, down, pause, up, for clips of nine poses. U4: hold, up, squeeze, down
const U4=[[900,0],[1300,0,8],[1000,8],[1900,8,0]],A4=[[900,0],[1200,0,1],[1000,1],[2000,1,0]];   // A4: as U4, for clips of two poses
const REP={
 'Back Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatBack','','Side',-4],['squatBack','front','Front',0]],thumb:[4,-3,80,78]},
 'Front Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatFront','','Side',-4],['squatFront','front','Front',0]],thumb:[4,-3,80,78]},
 'Goblet Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatGoblet','','Side',-4],['squatGoblet','front','Front',0]],thumb:[4,-3,80,78]},
 'Leg Press':{fam:'Squat and leg press',h:86,t:[[900,0],[1800,0,1],[700,1],[1300,1,0]],v:[['legpress','','Side',5],['map','front','Muscle map',0]],thumb:[1,4,94,78]},
 'Hack Squat':{fam:'Squat and leg press',h:114,t:[[900,0],[1800,0,1],[700,1],[1300,1,0]],v:[['hack','','Side',4],['hack','front','Front',0]],thumb:[1,6,90,84]},
 'Leg Extension':{fam:'Squat and leg press',h:92,t:[[900,0],[1200,0,1],[1000,1],[2000,1,0]],v:[['legext','','Side',13],['map','front','Muscle map',0]],thumb:[1,13,88,80]},
 'Smith Machine Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatSmith','','Side',0],['squatSmith','front','Front',0]],thumb:[4,-2,80,78]},
 'Deadlift':{fam:'Hinge and glutes',h:108,t:[[1000,0],[1000,0,1,2],[1000,2,3,4,5],[1000,5],[1800,5,4,3,2,1,0]],v:[['deadlift','','Side',0],['deadlift','back','Back',0]],thumb:[0,-2,80,78]},
 'Romanian Deadlift':{fade:3,fam:'Hinge and glutes',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['rdl','','Side',2],['rdl','back','Back',0]],thumb:[4,3,86,84]},
 'Stiff-Leg Deadlift':{fade:1,fam:'Hinge and glutes',h:108,t:[[900,4],[1300,...U],[1000,0],[2000,...D]],v:[['stiff','','Side',4],['map','back','Muscle map',0]],thumb:[4,6,86,84]},
 'Good Morning':{fade:3,fam:'Hinge and glutes',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['goodmorning','','Side',0],['goodmorning','back','Back',0]],thumb:[4,-2,86,84]},
 'Rack Pull':{fam:'Hinge and glutes',h:108,t:[[900,4],[1300,...U],[1000,0],[1800,...D]],v:[['rackpull','','Side',2],['rackpull','back','Back',0]],thumb:[4,2,86,84]},
 'Sumo Deadlift':{fam:'Hinge and glutes',h:108,t:[[900,0],[1000,0,1,2],[1100,2,3,4,5],[1800,5,4,3,2,1,0]],v:[['sumo','','Front',0],['sumoSide','','Side',0]],thumb:[0,0,88,78]},
 'Cable Pull-Through':{fam:'Hinge and glutes',h:108,t:[[900,1],[1800,1,0],[1000,0,1],[1000,1]],v:[['pullthrough','','Side',-12],['pullthrough','back','Back',0]],thumb:[0,-10,96,84]},
 'Kettlebell Swing':{fam:'Hinge and glutes',h:108,t:[[700,0],[700,0,1,2],[500,2],[900,2,1,0]],v:[['swing','','Side',8],['swing','back','Back',0]],thumb:[0,-2,86,84]},
 'Hip Thrust':{fam:'Hinge and glutes',h:74,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['hipthrust','','Side',-2],['map','back','Muscle map',0]],thumb:[1,-2,88,60]},
 'Glute Bridge':{fam:'Hinge and glutes',h:74,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['bridge','','Side',-6],['map','back','Muscle map',0]],thumb:[1,-6,90,56]},
 'Cable Kickback':{fam:'Hinge and glutes',h:108,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['kickCable','','Side',2],['kickCable','back','Back',0]],thumb:[1,2,108,108]},
 'Hip Abduction Machine':{fam:'Hinge and glutes',h:88,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['abduct','','Front',0],['map','back','Muscle map',0]],thumb:[1,0,84,84]},
 'Back Extension':{fam:'Hinge and glutes',h:92,t:[[900,1],[1900,1,0],[1300,0,1],[900,1]],v:[['backext','','Side',0],['map','back','Muscle map',0]],thumb:[1,0,92,84]},
 'Lat Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1300,...D],[1000,4],[2000,...U]],v:[['pulldown','','Back',0],['pulldownSide','','Side',4]],thumb:[4,0,100,94]},
 'Pull-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,...D],[1000,4],[2000,...U]],v:[['pullup','','Back',0],['pullupSide','','Side',-3]],thumb:[4,0,98,125]},
 'Assisted Pull-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,...D],[1000,4],[2000,...U]],v:[['pullupAsstSide','','Side',2],['pullupAsst','','Back',0]],thumb:[4,2,98,125]},
 'Chin-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,...D],[1000,4],[2000,...U]],v:[['chinup','','Side',-3],['chinupFront','','Front',0]],thumb:[4,-3,98,125]},
 'Close-Grip Lat Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1300,...D],[1000,4],[2000,...U]],v:[['pulldownClose','','Side',4],['pulldownCloseBack','','Back',0]],thumb:[4,4,104,108]},
 'Straight-Arm Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1500,0,1],[1000,1],[2000,1,0]],v:[['pulldownStraight','','Side',12],['pulldownStraight','back','Back',0]],thumb:[1,12,104,112]},
 'Dead Hang':{fam:'Vertical pull',h:120,t:[[1500,0,1],[3500,1],[1500,1,0]],v:[['deadhang','','Front',0],['deadhangSide','','Side',2]],thumb:[1,0,92,114]},
 'Barbell Bench Press':{fam:'Bench, push-up and dips',h:86,t:P4,v:[['bench','','Side',-4],['bench','chest','From above',0]],thumb:[8,-4,90,72]},
 'Incline Barbell Bench Press':{fam:'Bench, push-up and dips',h:92,t:P4,v:[['benchIncl','','Side',0],['benchIncl','chest','Facing the chest',0]],thumb:[8,0,84,78]},
 'Decline Bench Press':{fam:'Bench, push-up and dips',h:86,t:P4,v:[['benchDecl','','Side',-1],['benchDecl','chest','From above',0]],thumb:[8,-1,92,72]},
 'Dumbbell Bench Press':{fam:'Bench, push-up and dips',h:86,t:P4,v:[['benchDb','','Side',-4],['benchDb','chest','From above',0]],thumb:[0,-4,90,72]},
 'Incline Dumbbell Press':{fam:'Bench, push-up and dips',h:92,t:P4,v:[['benchInclDb','','Side',0],['benchInclDb','chest','Facing the chest',0]],thumb:[0,0,84,88]},
 'Chest Press Machine':{fam:'Bench, push-up and dips',h:96,t:[[900,0],[1200,0,8],[1000,8],[1900,8,0]],v:[['pressMach','','Side',6],['pressMach','front','Front',0]],thumb:[8,6,84,92]},
 'Smith Machine Bench Press':{fam:'Bench, push-up and dips',h:86,t:P4,v:[['benchSmith','','Side',-4],['benchSmith','chest','From above',0]],thumb:[8,-4,90,78]},
 'Close-Grip Bench Press':{fam:'Bench, push-up and dips',h:86,t:P4,v:[['benchClose','','Side',-4],['benchClose','chest','From above',0]],thumb:[8,0,90,96,1]},
 'Push-Up':{fam:'Bench, push-up and dips',h:100,w:106,t:P4,v:[['pushup','','Side',-6],['pushup','chest','From below',0]],thumb:[8,-6,106,50]},
 'Diamond Push-Up':{fam:'Bench, push-up and dips',h:100,w:106,t:P4,v:[['pushupDiamond','','Side',-6],['pushupDiamond','chest','From below',0]],thumb:[8,0,80,104,1]},
 'Chest Dips':{fam:'Bench, push-up and dips',h:104,t:P4,v:[['dipsChest','','Side',-2],['dipsChest','front','Front',0]],thumb:[8,-2,84,92]},
 'Triceps Dips':{fam:'Bench, push-up and dips',h:104,t:P4,v:[['dipsTri','','Side',-2],['dipsTri','back','Back',0]],thumb:[8,-2,84,92]},
 'Bench Dips':{fam:'Bench, push-up and dips',h:80,t:P4,v:[['benchDips','','Side',4],['benchDips','back','Back',0]],thumb:[8,4,80,66]},
 'Overhead Press':{fam:'Overhead press and raises',h:120,t:U4,v:[['ohp','','Side',0],['ohp','front','Front',0]],thumb:[8,0,96,127]},
 'Dumbbell Shoulder Press':{fam:'Overhead press and raises',h:96,t:U4,v:[['dbPress','front','Front',0],['dbPress','','Side',4]],thumb:[0,0,80,76]},
 'Arnold Press':{fam:'Overhead press and raises',h:96,t:U4,v:[['arnold','front','Front',0],['arnold','','Side',4]],thumb:[0,0,80,76]},
 'Machine Shoulder Press':{fam:'Overhead press and raises',h:96,t:U4,v:[['machPress','','Side',10],['machPress','front','Front',0]],thumb:[8,10,84,92]},
 'Push Press':{fam:'Overhead press and raises',h:120,t:[[900,0],[900,0,2],[1300,3,10],[1000,10],[2000,10,17]],v:[['pushpress','','Side',0],['pushpress','front','Front',0]],thumb:[2,0,90,94]},
 'Lateral Raise':{fam:'Overhead press and raises',h:98,t:U4,v:[['latRaise','front','Front',0],['latRaise','','Side',4]],thumb:[8,0,94,106]},
 'Cable Lateral Raise':{fam:'Overhead press and raises',h:98,t:U4,v:[['latRaiseCable','front','Front',0],['latRaiseCable','','Side',4]],thumb:[8,0,94,106]},
 'Front Raise':{fam:'Overhead press and raises',h:98,t:U4,v:[['frontRaise','','Side',8],['frontRaise','front','Front',0]],thumb:[8,8,90,106]},
 'Upright Row':{fam:'Overhead press and raises',h:98,t:U4,v:[['upright','front','Front',0],['upright','','Side',2]],thumb:[8,0,84,106]},
 'Barbell Shrug':{fam:'Overhead press and raises',h:98,t:U4,v:[['shrugBb','back','Back',0],['shrugBb','','Side',2]],thumb:[8,0,94,106]},
 'Dumbbell Shrug':{fam:'Overhead press and raises',h:98,t:U4,v:[['shrugDb','back','Back',0],['shrugDb','','Side',2]],thumb:[8,0,84,106]},
 'Barbell Row':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rowBb','','Side',2],['rowBb','spine','Back, from above',0]],thumb:[8,2,84,84]},
 'Pendlay Row':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rowPend','','Side',2],['rowPend','spine','Back, from above',0]],thumb:[0,2,84,72]},
 'Dumbbell Row':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rowDb','','Side',0],['rowDb','spine','Back, from above',0]],thumb:[8,0,90,72]},
 'T-Bar Row':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rowT','','Side',-8],['rowT','spine','Back, from above',0]],thumb:[8,-10,92,88]},
 'Seated Cable Row':{fam:'Rows and rear shoulders',h:84,t:U4,v:[['rowCable','','Side',28],['rowCable','spine','Back',0]],thumb:[8,28,92,72]},
 'Chest-Supported Row':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rowChest','','Side',2],['rowChest','spine','Back, from above',0]],thumb:[8,2,84,90]},
 'Machine Row':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rowMach','','Side',14],['rowMach','back','Back',0]],thumb:[8,14,80,84]},
 'Inverted Row':{fam:'Rows and rear shoulders',h:98,w:106,t:U4,v:[['rowInv','','Side',28],['rowInv','spine','Back, from below',0]],thumb:[8,28,106,66]},
 'Rear Delt Fly':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rearFly','spine','Back, from above',0],['rearFly','','Side',2]],thumb:[8,0,94,98]},
 'Reverse Pec Deck':{fam:'Rows and rear shoulders',h:88,t:U4,v:[['rearDeck','back','Back',0],['rearDeck','','Side',10]],thumb:[8,0,94,92]},
 'Face Pull':{fam:'Rows and rear shoulders',h:104,t:U4,v:[['facepull','','Side',22],['facepull','back','Back',0]],thumb:[8,24,94,112]},
 /* wave 3 */
 'Bulgarian Split Squat':{fade:3,fam:'Single leg, leg curls and calves',h:98,t:[[900,0],[2000,0,4],[700,4],[1300,4,0]],v:[['bulgarian','','Side',-10],['bulgarian','front','Front',0]],thumb:[4,-12,106,80]},
 'Walking Lunge':{fade:3,fam:'Single leg, leg curls and calves',h:98,t:[[900,0],[1500,0,7],[1100,7,12],[2000,12,24]],v:[['lungeWalk','','Side',4],['lungeWalk','front','Front',0]],thumb:[7,6,122,92]},
 'Reverse Lunge':{fade:3,fam:'Single leg, leg curls and calves',h:98,t:[[900,0],[1100,0,4],[1100,4,8],[1500,8,0]],v:[['lungeRev','','Side',-14],['lungeRev','front','Front',0]],thumb:[8,-12,110,83]},
 'Step-Up':{fade:1,fam:'Single leg, leg curls and calves',h:114,t:[[900,0],[1700,0,12],[1000,12],[2100,12,0]],v:[['stepup','','Side',12],['stepup','front','Front',0]],thumb:[3,12,128,96]},
 'Lying Leg Curl':{fam:'Single leg, leg curls and calves',h:74,w:114,t:[[900,0],[1200,0,1],[1000,1],[2000,1,0]],v:[['curlLying','','Side',0],['map','back','Muscle map',0]],thumb:[1,8,90,68]},
 'Seated Leg Curl':{fam:'Single leg, leg curls and calves',h:88,t:[[900,0],[1200,0,1],[1000,1],[2000,1,0]],v:[['curlSeated','','Side',12],['map','back','Muscle map',0]],thumb:[1,8,104,78]},
 'Nordic Curl':{fam:'Single leg, leg curls and calves',h:88,w:112,t:[[900,0],[2600,0,6],[900,6,8],[2100,8,0]],v:[['nordic','','Side',18],['map','back','Muscle map',0]],thumb:[4,10,98,74]},
 'Glute-Ham Raise':{fam:'Single leg, leg curls and calves',h:112,w:128,t:[[900,0],[2200,0,8],[900,8],[1700,8,0]],v:[['ghr','','Side',20],['map','back','Muscle map',0]],thumb:[4,6,124,93]},
 'Standing Calf Raise':{fam:'Single leg, leg curls and calves',h:110,t:[[900,0],[1100,0,4],[1000,4],[1900,4,0]],v:[['calfStand','','Side',10],['calfStand','','Close up',6,.42]],thumb:[4,12,72,54]},
 'Seated Calf Raise':{fam:'Single leg, leg curls and calves',h:90,t:[[900,0],[1100,0,4],[1000,4],[1900,4,0]],v:[['calfSeat','','Side',14],['calfSeat','','Close up',28,.5]],thumb:[4,18,80,60]},
 'Leg Press Calf Raise':{fam:'Single leg, leg curls and calves',h:86,w:106,t:[[900,0],[1100,0,1],[1000,1],[1900,1,0]],v:[['calfPress','','Side',14],['calfPress','','Close up',24,.5,28]],thumb:[1,14,106,80]},
 'Donkey Calf Raise':{fam:'Single leg, leg curls and calves',h:92,t:[[900,0],[1100,0,4],[1000,4],[1900,4,0]],v:[['calfDonkey','','Side',14],['calfDonkey','','Close up',6,.48]],thumb:[4,10,112,84]},
 'Dumbbell Fly':{fam:'Chest flies',h:86,w:104,t:P4,v:[['fly','chest','From above',0],['fly','','Side',-4]],thumb:[4,0,108,81,0,13]},
 'Incline Dumbbell Fly':{fam:'Chest flies',h:92,w:104,t:P4,v:[['flyIncl','chest','Facing the chest',0],['flyIncl','','Side',0]],thumb:[0,0,104,78,1]},
 'Cable Crossover':{fam:'Chest flies',h:104,w:112,t:U4,v:[['crossover','front','Front',0],['crossover','','Side',4]],thumb:[5,0,116,87,0,14]},
 'Low-to-High Cable Fly':{fam:'Chest flies',h:104,w:112,t:U4,v:[['flyLow','front','Front',0],['flyLow','','Side',8]],thumb:[2,0,116,87,0,10]},
 'Pec Deck Machine':{fam:'Chest flies',h:96,w:104,t:U4,v:[['pecdeck','front','Front',0],['pecdeck','','Side',8]],thumb:[4,0,104,78,0,16]},
 'Triceps Pushdown (Rope)':{fam:'Triceps extensions',h:112,t:[[900,0],[1200,0,1],[1000,1],[2000,1,0]],v:[['pushdownRope','','Side',8],['pushdownRope','front','Front',0]],thumb:[1,10,100,75,0,36]},
 'Triceps Pushdown (Bar)':{fam:'Triceps extensions',h:112,t:[[900,0],[1200,0,1],[1000,1],[2000,1,0]],v:[['pushdownBar','','Side',8],['pushdownBar','back','Back',0]],thumb:[0,10,100,75,0,36]},
 'Skull Crusher':{fam:'Triceps extensions',h:86,t:[[900,0],[1900,0,1],[800,1],[1300,1,0]],v:[['skull','','Side',-4],['map','back','Muscle map',0]],thumb:[1,-6,92,69]},
 'Overhead Dumbbell Extension':{fam:'Triceps extensions',h:118,w:104,t:[[900,1],[1900,1,0],[900,0],[1300,0,1]],v:[['ohExtDb','','Side',0],['ohExtDb','back','Back',0]],thumb:[0,0,84,63,0,46]},
 'Overhead Cable Extension':{fam:'Triceps extensions',h:118,w:104,t:[[900,0],[1300,0,1],[1000,1],[1900,1,0]],v:[['ohExtCable','','Side',-8],['ohExtCable','back','Back',0]],thumb:[1,-14,152,114]},
 'Triceps Kickback':{fam:'Triceps extensions',h:88,t:[[900,0],[1200,0,1],[1000,1],[1900,1,0]],v:[['kickback','','Side',0],['kickback','spine','Back, from above',0]],thumb:[1,0,102,76]},
 'Barbell Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlBb','','Side',4],['curlBb','front','Front',0]],thumb:[1,4,74,56,0,44]},
 'EZ-Bar Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlEz','front','Front',0],['curlEz','','Side',4]],thumb:[.5,0,74,56,0,40]},
 'Dumbbell Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlDb','front','Front',0],['curlDb','','Side',4]],thumb:[.6,0,74,56,0,42]},
 'Hammer Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlHammer','','Side',4],['curlHammer','front','Front',0]],thumb:[1,4,74,56,0,44]},
 'Incline Dumbbell Curl':{fam:'Curls and forearms',h:86,t:A4,v:[['curlIncl','','Side',4],['curlIncl','front','Front',0]],thumb:[0,4,94,70]},
 'Preacher Curl':{fam:'Curls and forearms',h:90,t:A4,v:[['preacher','','Side',4],['preacher','front','Front',0]],thumb:[1,4,100,75]},
 'Concentration Curl':{fam:'Curls and forearms',h:80,t:A4,v:[['concentration','','Side',6],['concentration','front','Front',0]],thumb:[1,8,92,69]},
 'Cable Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlCable','','Side',12],['curlCable','front','Front',0]],thumb:[1,10,126,95]},
 // held back (see hold in docs/research/wave3-curls.json): 'Spider Curl':{fam:'Curls and forearms',h:88,t:A4,v:[['spider','','Side',2],['map','front','Muscle map',0]],thumb:[1,2,110,83]},
 'Bayesian Cable Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['bayesian','','Side',-14],['bayesian','front','Front',0]],thumb:[0,-16,126,95]},
 'Rope Hammer Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlRope','front','Front',0],['curlRope','','Side',12]],thumb:[1,0,126,95]},
 'Reverse Curl':{fam:'Curls and forearms',h:98,t:A4,v:[['curlRev','front','Front',0],['curlRev','','Side',4]],thumb:[0,0,74,56,0,40]},
 'Wrist Curl':{fam:'Curls and forearms',h:80,t:[[900,0],[1100,0,1],[1000,1],[1700,1,0]],v:[['wrist','','Side',8],['wrist','','Close up',22,.46,14]],thumb:[1,20,64,48,0,3]},
 'Reverse Wrist Curl':{fam:'Curls and forearms',h:80,t:[[900,0],[1100,0,1],[1000,1],[1700,1,0]],v:[['wristRev','','Side',8],['wristRev','','Close up',22,.46,14]],thumb:[0,20,64,48,0,3]},
};

/* wave 4. loop:1 = a stride, stroke or turn that joins up with itself, at one steady speed. alt:1 = left and right take turns: notes and levels are for the right side,
   nearest you in the side view, and the left side shows the same thing half a turn later. stops:1 = hold every position instead of flowing through */
const Q4=(n=24,ms=900)=>[0,1,2,3].map(i=>[ms,n*i/4,n*(i+1)/4]),LP=(ms,...to)=>to.map((b,i)=>[ms*(b-(to[i-1]||0)),to[i-1]||0,b]),SL='Side, slowed down',TW=[[1000,0],[1500,0,6],[1500,6,12],[3000,12,24]],W4={
 'Plank':{fam:'Core',h:62,w:108,t:[[1200,0],[1500,0,8],[3500,8],[1500,8,0]],v:[['plank','','Side',-6],['map','front','Muscle map',0]],thumb:[8,-6,106,46]},
 'Side Plank':{fam:'Core',h:62,w:108,t:[[1200,0],[1500,0,1],[3500,1],[1500,1,0]],v:[['sideplank','','Front',2],['map','front','Muscle map',0]],thumb:[1,2,104,56]},
 'Crunch':{fam:'Core',h:62,t:U4,v:[['crunch','','Side',-2],['map','front','Muscle map',0]],thumb:[8,-2,92,50]},
 'Cable Crunch':{fam:'Core',h:110,t:U4,v:[['crunchCable','','Side',4],['map','front','Muscle map',0]],thumb:[8,6,84,76]},
 'Hanging Leg Raise':{fam:'Core',h:128,w:104,t:[[900,0],[2600,0,8],[1000,8],[3000,8,0]],v:[['legraise','','Side',16],['legraise','front','Front',0]],thumb:[8,18,100,124]},
 'Hanging Knee Raise':{fam:'Core',h:128,t:[[900,0],[1500,0,8],[1000,8],[2000,8,0]],v:[['kneeraise','','Side',6],['kneeraise','front','Front',0]],thumb:[8,6,92,124]},
 'Ab Wheel Rollout':{fam:'Core',h:66,w:112,t:[[900,0],[2100,0,8],[900,8],[1700,8,0]],v:[['abwheel','','Side',24],['map','front','Muscle map',0]],thumb:[8,24,108,54]},
 'Russian Twist':{fam:'Core',h:66,t:TW,v:[['russian','front','Front',0],['russian','','Side',2]],thumb:[6,2,84,64,1]},
 'Sit-Up':{fam:'Core',h:66,t:[[900,0],[1300,0,3],[1400,3,8],[2600,8,0]],v:[['situp','','Side',-2],['map','front','Muscle map',0]],thumb:[6,-2,92,60]},
 'Bicycle Crunch':{fam:'Core',h:112,w:100,t:TW,v:[['bicycle','','Side',2],['bicycle','chest','From above',0]],thumb:[6,2,96,58]},
 'Dead Bug':{fam:'Core',h:116,w:108,t:TW,v:[['deadbug','','Side',-4],['deadbug','chest','From above',0]],thumb:[6,-6,112,58]},
 'Pallof Press':{fam:'Core',h:104,w:104,t:[[900,0],[1400,0,8],[2000,8],[1600,8,0]],v:[['pallof','front','Front',14],['pallof','','Side',8]],thumb:[8,14,96,106]},
 'Cable Woodchop':{fam:'Core',h:112,w:106,t:[[900,0],[2000,0,8],[1000,8],[2700,8,0]],v:[['woodchop','front','Front',14],['woodchop','','Side',6]],thumb:[4,14,100,112]},
 'Mountain Climbers':{fam:'Core',h:96,w:110,loop:1,alt:1,t:Q4(24,900),v:[['climber','',SL,-10],['climber','chest','From below',0]],thumb:[2,-10,108,54]},
 'Power Clean':{fam:'Olympic, carries and full body',h:116,t:[[1000,0],[1100,0,4],[900,4,8],[1000,8,10],[1800,10,20],[1500,20,23],[4200,23,41]],v:[['clean','',SL,2],['clean','front','Front',0]],thumb:[20,2,86,96]},
 'Snatch':{fam:'Olympic, carries and full body',h:120,t:[[1000,0],[1100,0,4],[900,4,8],[1000,8,10],[2200,10,20],[2100,20,25],[5600,25,43]],v:[['snatch','',SL,2],['snatch','front','Front',0]],thumb:[20,0,90,100]},
 'Thruster':{fam:'Olympic, carries and full body',h:120,t:[[900,0],[1900,0,6],[1200,6,12],[1300,12,18],[1700,18,24]],v:[['thruster','','Side',0],['thruster','front','Front',0]],thumb:[6,0,80,78]},
 'Turkish Get-Up':{fam:'Olympic, carries and full body',h:120,w:118,stops:1,t:[[1200,0],[3000,0,2],[1400,2,3],[1900,3,5],[1700,5,7],[1700,7,9],[7000,9,0]],v:[['tgu','','Side',4],['map','front','Muscle map',0]],thumb:[7,-2,80,104]},
 'Sled Push':{fam:'Olympic, carries and full body',h:92,w:112,loop:1,alt:1,t:Q4(),v:[['sled','','Side',8],['sled','back','Back',0]],thumb:[2,6,112,92]},
 "Farmer's Carry":{fam:'Olympic, carries and full body',h:104,loop:1,alt:1,t:Q4(),v:[['carry','front','Front',0],['carry','','Side',0]],thumb:[3,0,80,108]},
 'Burpees':{fam:'Olympic, carries and full body',h:122,w:118,t:[[1700,0,6],[2100,6,14],[2100,14,22],[4000,22,38]],v:[['burpee','','Side',-14],['burpee','front','Front',0]],thumb:[11,-14,104,60]},
 'Treadmill Run':{fam:'Cardio',h:106,loop:1,alt:1,t:LP(180,4,9,17,24),v:[['run','',SL,2],['run','back','Back',0]],thumb:[0,4,92,106]},
 'Incline Walk':{fam:'Cardio',h:106,loop:1,alt:1,t:LP(200,3,12,15,24),v:[['incline','',SL,2],['incline','back','Back',0]],thumb:[0,4,92,106]},
 'Stationary Bike':{fam:'Cardio',h:116,w:98,loop:1,alt:1,t:Q4(24,800),v:[['bike','',SL,8],['bike','front','Front',0]],thumb:[6,8,92,108]},
 'Rowing Machine':{fam:'Cardio',h:84,w:118,loop:1,t:LP(165,4,13,17,32),v:[['row','',SL,16],['row','back','Back',0]],thumb:[1,20,106,78]},
 'Elliptical':{fam:'Cardio',h:116,w:98,loop:1,alt:1,t:Q4(24,850),v:[['elliptical','',SL,6],['elliptical','back','Back',0]],thumb:[2,8,92,108]},
 'Stair Climber':{fam:'Cardio',h:118,w:98,loop:1,alt:1,t:LP(200,3,11,15,24),v:[['stairs','',SL,6],['stairs','back','Back',0]],thumb:[1,8,92,108]},
 'Jump Rope':{fam:'Cardio',h:118,w:106,loop:1,t:Q4(24,800),v:[['rope','',SL,0],['rope','front','Front',0]],thumb:[18,0,92,118,1]},
 'Swimming':{fam:'Cardio',h:76,w:122,loop:1,alt:1,t:LP(150,8,16,21,32),v:[['swim','',SL,-6],['swim','top','From above',0]],thumb:[13,-6,116,62]},
 'Battle Ropes':{fam:'Cardio',h:96,w:112,loop:1,alt:1,t:Q4(24,800),v:[['battle','front','Front',0],['battle','',SL,32]],thumb:[6,26,112,96,1]},
};Object.assign(REP,W4);
/* Hot spots. One fixed set of muscles per lift (the five that matter most), each at its own level in every phase,
   so nothing switches on or off because another muscle overtook it. */
function litSet(e){
  const s={};e.phases.forEach(p=>Object.entries(p.muscles).sort((a,b)=>b[1].level-a[1].level).slice(0,3).forEach(([m,v])=>{if(v.level>1)s[m]=1}));
  const sc=m=>e.phases.reduce((q,p)=>{const l=p.muscles[m]?p.muscles[m].level:0;return[Math.max(q[0],l),q[1]+l]},[0,0]);
  return Object.keys(s).map(m=>[m,...sc(m)]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,5).map(x=>x[0])}
/* Levels at x ms into the rep. Effort rises and falls over about a second, however short the phase is.
   lock = loop one phase only. */
const FADE_MS=1100;
function hot(e,r,x,lock=-1){
  const T=r.t,n=T.length,tot=T.reduce((s,q)=>s+q[0],0),set=litSet(e),o={},N=48;let W=0;
  const raw=(i,k,m)=>{let v=e.phases[i].muscles[m];v=v?v.level:0;if(r.fade===i){const q=Math.min(1,Math.max(0,(k-.45)/.55));v+=(Math.min(v,1.3)-v)*q*q*(3-2*q)}return v};
  for(let j=0;j<N;j++){const u=(j+.5)/N*2-1,w=1+Math.cos(Math.PI*u);let y=x+u*FADE_MS/2,i=0;W+=w;
    if(lock>=0){i=lock;y=Math.min(T[i][0],Math.max(0,y))}else{y=((y%tot)+tot)%tot;while(i<n-1&&y>=T[i][0])y-=T[i++][0]}
    for(const m of set)o[m]=(o[m]||0)+w*raw(i,y/T[i][0],m)}
  for(const m of set)o[m]/=W;return o}
/* how tightened each muscle is, 0 long to 1 short, k of the way through phase i: squeezing phases tighten it, stretching phases let it out, holds keep it where it was */
const pump=(e,i,k)=>{const o={},n=e.phases.length,q=k*k*(3-2*k);
  for(const m of litSet(e)){let s=0;const out=e.phases.some(p=>p.muscles[m]&&p.muscles[m].action==='lengthening'),easing=j=>!out&&Object.values(e.phases[j].muscles).some(v=>v.action==='lengthening');   // never marked as stretching: let it out while the others do
    const go=(j,x)=>{const v=e.phases[j].muscles[m],a=v&&v.action;return a==='shortening'?s+(1-s)*x:a==='lengthening'||easing(j)?s*(1-x):s};
    for(let j=0;j<n+i;j++)s=go(j%n,1);o[m]=go(i,q)}
  return o};
/* How far along its path a phase is, k (0..1) of the way through its time. It starts and stops gently, except where the next phase
   carries on along the same path (off the floor, then past the knees): there the bar keeps moving. alone = this phase is looping by itself. */
const glide=(r,i,k,alone)=>{if(r.loop&&!alone)return k;const T=r.t,n=T.length,sp=j=>T[j].length>2?(T[j].at(-1)-T[j][1])/T[j][0]:0,on=(a,b)=>!alone&&!r.stops&&a>=0&&b<n&&sp(a)*sp(b)>0&&T[a].at(-1)===T[b][1];
  const v=(a,b)=>on(a,b)?Math.min(3,(sp(a)+sp(b))/2/sp(i)):0,a=v(i-1,i),b=v(i,i+1);return k*k*(3-2*k)+a*k*(1-k)*(1-k)-b*k*k*(1-k)};
