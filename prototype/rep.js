/* How each rep plays: h = picture height, t = [ms, key poses travelled through] per phase (same order as the notes),
   v = the two angles [clip, derived view ('' = the clip's own), label, centre x]; clip 'map' = standing muscle view, front or back.
   fade = phases that end standing tall, where the load on the hips and knees drops away.
   thumb = [key pose, centre x, width, height] for the small picture. */
const D=[0,1,2,3,4],U=[4,3,2,1,0];
const REP={
 'Back Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatBack','','Side',-4],['squatBack','front','Front',0]],thumb:[4,-3,80,78]},
 'Front Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatFront','','Side',-4],['squatFront','front','Front',0]],thumb:[4,-3,80,78]},
 'Goblet Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatGoblet','','Side',-4],['squatGoblet','front','Front',0]],thumb:[4,-3,80,78]},
 'Leg Press':{fam:'Squat and leg press',h:86,t:[[900,0],[1800,0,1],[700,1],[1300,1,0]],v:[['legpress','','Side',5],['map','front','Muscles',0]],thumb:[1,4,94,78]},
 'Hack Squat':{fam:'Squat and leg press',h:114,t:[[900,0],[1800,0,1],[700,1],[1300,1,0]],v:[['hack','','Side',4],['hack','front','Front',0]],thumb:[1,6,90,84]},
 'Leg Extension':{fam:'Squat and leg press',h:92,t:[[900,0],[1200,0,1],[800,1],[2000,1,0]],v:[['legext','','Side',13],['map','front','Muscles',0]],thumb:[1,13,88,80]},
 'Smith Machine Squat':{fade:3,fam:'Squat and leg press',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['squatSmith','','Side',0],['squatSmith','front','Front',0]],thumb:[4,-2,80,78]},
 'Deadlift':{fam:'Hinge and glutes',h:108,t:[[1000,0],[1000,0,1],[800,1,2],[900,2],[1800,2,1,0]],v:[['deadlift','','Side',0],['deadlift','back','Back',0]],thumb:[0,-2,80,78]},
 'Romanian Deadlift':{fade:3,fam:'Hinge and glutes',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['rdl','','Side',2],['rdl','back','Back',0]],thumb:[4,3,86,84]},
 'Stiff-Leg Deadlift':{fade:1,fam:'Hinge and glutes',h:108,t:[[900,4],[1300,...U],[700,0],[2000,...D]],v:[['stiff','','Side',4],['map','back','Muscles',0]],thumb:[4,6,86,84]},
 'Good Morning':{fade:3,fam:'Hinge and glutes',h:108,t:[[900,0],[2000,...D],[700,4],[1300,...U]],v:[['goodmorning','','Side',0],['goodmorning','back','Back',0]],thumb:[4,-2,86,84]},
 'Rack Pull':{fam:'Hinge and glutes',h:108,t:[[900,4],[1300,...U],[900,0],[1800,...D]],v:[['rackpull','','Side',2],['rackpull','back','Back',0]],thumb:[4,2,86,84]},
 'Sumo Deadlift':{fam:'Hinge and glutes',h:108,t:[[900,0],[1000,0,1],[800,1,2],[1800,2,1,0]],v:[['sumo','','Front',0],['sumoSide','','Side',0]],thumb:[0,0,88,78]},
 'Cable Pull-Through':{fam:'Hinge and glutes',h:108,t:[[900,1],[1800,1,0],[1000,0,1],[900,1]],v:[['pullthrough','','Side',-12],['pullthrough','back','Back',0]],thumb:[0,-10,96,84]},
 'Kettlebell Swing':{fam:'Hinge and glutes',h:108,t:[[700,0],[700,0,1,2],[500,2],[900,2,1,0]],v:[['swing','','Side',8],['swing','back','Back',0]],thumb:[0,-2,86,84]},
 'Hip Thrust':{fam:'Hinge and glutes',h:74,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['hipthrust','','Side',-2],['map','back','Muscles',0]],thumb:[1,-2,88,60]},
 'Glute Bridge':{fam:'Hinge and glutes',h:74,t:[[900,0],[1100,0,1],[1000,1],[1800,1,0]],v:[['bridge','','Side',-6],['map','back','Muscles',0]],thumb:[1,-6,90,56]},
 'Cable Kickback':{fam:'Hinge and glutes',h:108,t:[[900,0],[1100,0,1],[800,1],[1800,1,0]],v:[['kickCable','','Side',2],['kickCable','back','Back',0]],thumb:[1,2,108,108]},
 'Hip Abduction Machine':{fam:'Hinge and glutes',h:88,t:[[900,0],[1100,0,1],[800,1],[1800,1,0]],v:[['abduct','','Front',0],['map','back','Muscles',0]],thumb:[1,0,84,84]},
 'Back Extension':{fam:'Hinge and glutes',h:92,t:[[900,1],[1900,1,0],[1300,0,1],[900,1]],v:[['backext','','Side',0],['map','back','Muscles',0]],thumb:[1,0,92,84]},
 'Lat Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1300,0,1,2],[800,2],[2000,2,1,0]],v:[['pulldown','','Back',0],['pulldownSide','','Side',4]],thumb:[2,0,100,94]},
 'Pull-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,0,1,2],[700,2],[2000,2,1,0]],v:[['pullup','','Back',0],['pullupSide','','Side',-3]],thumb:[2,0,98,125]},
 'Chin-Up':{fam:'Vertical pull',h:127,t:[[900,0],[1500,0,1,2],[700,2],[2000,2,1,0]],v:[['chinup','','Side',-3],['chinupFront','','Front',0]],thumb:[2,-3,98,125]},
 'Close-Grip Lat Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1300,0,1,2],[800,2],[2000,2,1,0]],v:[['pulldownClose','','Side',4],['pulldownCloseBack','','Back',0]],thumb:[2,4,104,108]},
 'Straight-Arm Pulldown':{fam:'Vertical pull',h:114,t:[[900,0],[1500,0,1],[800,1],[2000,1,0]],v:[['pulldownStraight','','Side',12],['pulldownStraight','back','Back',0]],thumb:[1,12,104,112]},
 'Dead Hang':{fam:'Vertical pull',h:120,t:[[1500,0,1],[3500,1],[1500,1,0]],v:[['deadhang','','Front',0],['deadhangSide','','Side',2]],thumb:[1,0,92,114]},
};
