/* Approved complete pairs, compiled without pixel, palette or alpha changes. */
(function(catalogue){
'use strict';
const previous=window.CityWardNativePairFrames;
const state=window.CityWardReviewedFrames={revision:catalogue.sourceRevision,status:'error',frames:160,actions:40,pairedOnly:false,idle:{type:'forehead_rest',frame:3,number:160}};
// Fail closed: an incomplete manifest must never bring the old paired sheets back.
window.CityWardNativePairFrames={sourceRevision:catalogue.sourceRevision,types:{}};
try{
 if(!previous||previous.sourceRevision!==catalogue.baselineRevision||window.CityWardArtRestoration?.status!=='ready')throw new Error('Reviewed ward baseline is unavailable.');
 const entries=Object.entries(catalogue.types),numbers=new Set();
 if(entries.length!==40)throw new Error('Reviewed ward action count is incomplete.');
 for(const [name,clip]of entries){
  const old=previous.types[name];
  if(!old||clip.frames.length!==4||JSON.stringify(old.phaseMap)!==JSON.stringify(clip.phaseMap)||old.fps!==clip.fps)throw new Error('Reviewed ward choreography mismatch: '+name);
  for(const frame of clip.frames){
   if(numbers.has(frame.number)||!frame.src.startsWith('assets/companions/ward-reviewed/'))throw new Error('Reviewed ward frame is duplicated or outside its release.');
   numbers.add(frame.number);
  }
 }
 if(numbers.size!==160)throw new Error('Reviewed ward frame count is incomplete.');
 window.CityWardNativePairFrames=catalogue;state.status='ready';
}catch(error){state.error=String(error.message||error);throw error;}
})({
 "sourceRevision": "ward-reviewed-40-batches-2026-12-17",
 "baselineRevision": "ward-originals-2026-12-12",
 "types": {
  "back_hug": {
   "src": "assets/companions/ward-reviewed/001-3f4a256613d4.png",
   "sourceFile": "001-3f4a256613d4.png",
   "sourceSha256": "3f4a256613d467bcce2d6dc6c902eb98f16d58028598da5e7b3aed7a35000939",
   "sourceScale": 0.43893262439924846,
   "scale": 0.43893262439924846,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-comfort-hh2:0:0",
     "sourceFrame": 0,
     "number": 1,
     "src": "assets/companions/ward-reviewed/001-3f4a256613d4.png",
     "sourceSha256": "3f4a256613d467bcce2d6dc6c902eb98f16d58028598da5e7b3aed7a35000939",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 75.87898089171973,
      "width": 273.5636942675159,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 101.8375796178344,
      "y": 27.955414012738853,
      "width": 273.5636942675159,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 429.3152866242038,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 233.62738853503183,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:0:1",
     "sourceFrame": 1,
     "number": 2,
     "src": "assets/companions/ward-reviewed/002-e91a8b62d9a4.png",
     "sourceSha256": "e91a8b62d9a45f665afceca5924b176b1ec46e6fd4d14f899f1ffe53fe3203a1",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 73.88216560509554,
      "width": 273.5636942675159,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 99.84076433121018,
      "y": 27.955414012738853,
      "width": 273.5636942675159,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 431.312101910828,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 233.62738853503183,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 327.4777070063694,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 237.62101910828025,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:0:2",
     "sourceFrame": 2,
     "number": 3,
     "src": "assets/companions/ward-reviewed/003-2f39fccd2dc6.png",
     "sourceSha256": "2f39fccd2dc6544853975c0e59faa53008737bb32d52cc0301278f1a762cf7b2",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 295.52866242038215,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 255.59235668789808,
      "y": 77.87579617834395,
      "width": 243.61146496815286,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 27.955414012738853,
      "width": 243.61146496815286,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 357.42993630573244,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 233.62738853503183,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 297.52547770700636,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 215.656050955414,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:0:3",
     "sourceFrame": 3,
     "number": 4,
     "src": "assets/companions/ward-reviewed/004-1040262bdeee.png",
     "sourceSha256": "1040262bdeee03e456c68579184a9ed9fb803a0932185501cd9748cfe1f95759",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 313.5,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 267.5732484076433,
      "y": 73.88216560509554,
      "width": 279.5541401273885,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 27.955414012738853,
      "width": 279.5541401273885,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 415.33757961783436,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 315.4968152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 223.64331210191082,
      "y": 363.4203821656051
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "shoulder_lean": {
   "src": "assets/companions/ward-reviewed/005-52fb8cc0532b.png",
   "sourceFile": "005-52fb8cc0532b.png",
   "sourceSha256": "52fb8cc0532bc58b4012cab41d8e5bffb4ffc212267fd7dfe7785e0203f058c8",
   "sourceScale": 0.43893262439924846,
   "scale": 0.43893262439924846,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-comfort-hh2:1:0",
     "sourceFrame": 4,
     "number": 5,
     "src": "assets/companions/ward-reviewed/005-52fb8cc0532b.png",
     "sourceSha256": "52fb8cc0532bc58b4012cab41d8e5bffb4ffc212267fd7dfe7785e0203f058c8",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 285.54458598726114,
      "y": 75.87898089171973,
      "width": 275.56050955414014,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 103.83439490445859,
      "y": 23.961783439490446,
      "width": 275.56050955414014,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 431.312101910828,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 235.62420382165604,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:1:1",
     "sourceFrame": 5,
     "number": 6,
     "src": "assets/companions/ward-reviewed/006-3f99211256c4.png",
     "sourceSha256": "3f99211256c41b26f70c0dac1f6f083e0c3e4ae2d7dc086a34d406312d1c0baf",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 283.54777070063693,
      "y": 83.86624203821655,
      "width": 273.5636942675159,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 101.8375796178344,
      "y": 23.961783439490446,
      "width": 273.5636942675159,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 429.3152866242038,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 235.62420382165604,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:1:2",
     "sourceFrame": 6,
     "number": 7,
     "src": "assets/companions/ward-reviewed/007-d422fac5d595.png",
     "sourceSha256": "d422fac5d5953f540893111cedfff9f5240c6dfe097fca961a87cc7f96d745ba",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 327.4777070063694,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 97.84394904458598,
      "width": 269.5700636942675,
      "height": 509.18789808917194
     },
     "eddie": {
      "x": 99.84076433121018,
      "y": 23.961783439490446,
      "width": 269.5700636942675,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 419.3312101910828,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 235.62420382165604,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 325.4808917197452,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:1:3",
     "sourceFrame": 7,
     "number": 8,
     "src": "assets/companions/ward-reviewed/008-fe49f1ff4122.png",
     "sourceSha256": "fe49f1ff4122fa7daf1b0eac731787bcaa3847004ab965360925888bb8ccd57d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 315.4968152866242,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 269.5700636942675,
      "y": 73.88216560509554,
      "width": 277.5573248407643,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 85.86305732484075,
      "y": 23.961783439490446,
      "width": 277.5573248407643,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 413.34076433121015,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 317.49363057324837,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 225.640127388535,
      "y": 359.42675159235665
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "two_hand_hold": {
   "src": "assets/companions/ward-reviewed/009-11b6a1fb3564.png",
   "sourceFile": "009-11b6a1fb3564.png",
   "sourceSha256": "11b6a1fb3564390162ed4df0da66dd54550571176a82efd14996405321635f5d",
   "sourceScale": 0.43893262439924846,
   "scale": 0.43893262439924846,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-comfort-hh2:2:0",
     "sourceFrame": 8,
     "number": 9,
     "src": "assets/companions/ward-reviewed/009-11b6a1fb3564.png",
     "sourceSha256": "11b6a1fb3564390162ed4df0da66dd54550571176a82efd14996405321635f5d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 285.54458598726114,
      "y": 77.87579617834395,
      "width": 277.5573248407643,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 101.8375796178344,
      "y": 25.958598726114648,
      "width": 277.5573248407643,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 437.3025477707006,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 235.62420382165604,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:2:1",
     "sourceFrame": 9,
     "number": 10,
     "src": "assets/companions/ward-reviewed/010-32f6217c159d.png",
     "sourceSha256": "32f6217c159d3588e7e8b88b5b49f5aa480567334080ce6db2f19687681ee2e4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 273.5636942675159,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 101.8375796178344,
      "y": 27.955414012738853,
      "width": 273.5636942675159,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 427.3184713375796,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 235.62420382165604,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:2:2",
     "sourceFrame": 10,
     "number": 11,
     "src": "assets/companions/ward-reviewed/011-02e164537490.png",
     "sourceSha256": "02e164537490bd038d4f78c3abdb295323e8cf33cd2b8882b63153ae78df02be",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 321.4872611464968,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 273.5636942675159,
      "y": 75.87898089171973,
      "width": 269.5700636942675,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 95.84713375796179,
      "y": 27.955414012738853,
      "width": 269.5700636942675,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 409.3471337579618,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 233.62738853503183,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 319.4904458598726,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:2:3",
     "sourceFrame": 11,
     "number": 12,
     "src": "assets/companions/ward-reviewed/012-1225a7f39d51.png",
     "sourceSha256": "1225a7f39d5174adad6dd5490cd674bc8b5abb349d490470914ac7e0c319459c",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 311.5031847133758,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 265.5764331210191,
      "y": 75.87898089171973,
      "width": 281.5509554140127,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 31.94904458598726,
      "width": 281.5509554140127,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 411.34394904458594,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 211.6624203821656,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 313.5,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 221.6464968152866,
      "y": 365.4171974522293
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "hand_warm": {
   "src": "assets/companions/ward-reviewed/013-d761cd301237.png",
   "sourceFile": "013-d761cd301237.png",
   "sourceSha256": "d761cd30123718daf711ecb44c0f0352911bd64de28688803801b8e7fbe21b30",
   "sourceScale": 0.43893262439924846,
   "scale": 0.43893262439924846,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-comfort-hh2:3:0",
     "sourceFrame": 12,
     "number": 13,
     "src": "assets/companions/ward-reviewed/013-d761cd301237.png",
     "sourceSha256": "d761cd30123718daf711ecb44c0f0352911bd64de28688803801b8e7fbe21b30",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 287.54140127388536,
      "y": 81.86942675159236,
      "width": 279.5541401273885,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 101.8375796178344,
      "y": 27.955414012738853,
      "width": 279.5541401273885,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 437.3025477707006,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 233.62738853503183,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:3:1",
     "sourceFrame": 13,
     "number": 14,
     "src": "assets/companions/ward-reviewed/014-28f186a4bf32.png",
     "sourceSha256": "28f186a4bf326cc3eebd56d035e0ea9b22058141e8ce0b959d1f51dd965df789",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 285.54458598726114,
      "y": 81.86942675159236,
      "width": 273.5636942675159,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 103.83439490445859,
      "y": 29.952229299363054,
      "width": 273.5636942675159,
      "height": 573.0859872611464
     },
     "aiAnchor": {
      "x": 429.3152866242038,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 235.62420382165604,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:3:2",
     "sourceFrame": 14,
     "number": 15,
     "src": "assets/companions/ward-reviewed/015-e3750b538491.png",
     "sourceSha256": "e3750b538491fe32de1a827d3a3ed03dd9ca2e6c30319d69ff8b7482b5a6d9ea",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 321.4872611464968,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 271.5668789808917,
      "y": 79.87261146496814,
      "width": 269.5700636942675,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 29.952229299363054,
      "width": 269.5700636942675,
      "height": 573.0859872611464
     },
     "aiAnchor": {
      "x": 409.3471337579618,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 233.62738853503183,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 317.49363057324837,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-comfort-hh2:3:3",
     "sourceFrame": 15,
     "number": 16,
     "src": "assets/companions/ward-reviewed/016-769c22404eb2.png",
     "sourceSha256": "769c22404eb2c15f606e2ee963339133b6bd412ca34740d77dbb646c72b39217",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 315.4968152866242,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 267.5732484076433,
      "y": 81.86942675159236,
      "width": 279.5541401273885,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 29.952229299363054,
      "width": 279.5541401273885,
      "height": 573.0859872611464
     },
     "aiAnchor": {
      "x": 417.3343949044586,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 211.6624203821656,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 315.4968152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 221.6464968152866,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "thumb_rub": {
   "src": "assets/companions/ward-reviewed/017-dfbba9756b13.png",
   "sourceFile": "017-dfbba9756b13.png",
   "sourceSha256": "dfbba9756b137b9ad1e28c72f9785b1125a73976a5a274ed1d0d46967cc5bf1c",
   "sourceScale": 0.4348466377821876,
   "scale": 0.4348466377821876,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-hands-hh3:0:0",
     "sourceFrame": 0,
     "number": 17,
     "src": "assets/companions/ward-reviewed/017-dfbba9756b13.png",
     "sourceSha256": "dfbba9756b137b9ad1e28c72f9785b1125a73976a5a274ed1d0d46967cc5bf1c",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 71.88535031847134,
      "width": 303.51592356687894,
      "height": 537.1433121019109
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 303.51592356687894,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 457.27070063694265,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:0:1",
     "sourceFrame": 1,
     "number": 18,
     "src": "assets/companions/ward-reviewed/018-6ec6fd8c1ff7.png",
     "sourceSha256": "6ec6fd8c1ff723abcec1e6d671549203da03e27767fcfe09f6f17bf1813071d8",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 339.45859872611464,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 71.88535031847134,
      "width": 305.51273885350315,
      "height": 537.1433121019109
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 465.25796178343944,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:0:2",
     "sourceFrame": 2,
     "number": 19,
     "src": "assets/companions/ward-reviewed/019-68ebce1fcdf9.png",
     "sourceSha256": "68ebce1fcdf9b2c451462d4a28f47b0d66fc379a7e5d53b12318fec4f2d1f01f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 285.54458598726114,
      "y": 71.88535031847134,
      "width": 305.51273885350315,
      "height": 537.1433121019109
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 443.2929936305732,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 237.62101910828025,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:0:3",
     "sourceFrame": 3,
     "number": 20,
     "src": "assets/companions/ward-reviewed/020-23ea1388adc4.png",
     "sourceSha256": "23ea1388adc427ad69bb783f3b8f8cb025156de65484bc1730c50c2069416324",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 337.46178343949043,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 71.88535031847134,
      "width": 305.51273885350315,
      "height": 537.1433121019109
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 461.2643312101911,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "palm_trace": {
   "src": "assets/companions/ward-reviewed/021-a1f1aa9247ad.png",
   "sourceFile": "021-a1f1aa9247ad.png",
   "sourceSha256": "a1f1aa9247adc8962524b558bdcb952a1580ffa5cb5fad1dca4b8731134aba96",
   "sourceScale": 0.4348466377821876,
   "scale": 0.4348466377821876,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-hands-hh3:1:0",
     "sourceFrame": 4,
     "number": 21,
     "src": "assets/companions/ward-reviewed/021-a1f1aa9247ad.png",
     "sourceSha256": "a1f1aa9247adc8962524b558bdcb952a1580ffa5cb5fad1dca4b8731134aba96",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 73.88216560509554,
      "width": 305.51273885350315,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 21.96496815286624,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-hands-hh3:1:1",
     "sourceFrame": 5,
     "number": 22,
     "src": "assets/companions/ward-reviewed/022-2e823af6ed60.png",
     "sourceSha256": "2e823af6ed600b151bda20d16a99cfa4f6eedc013c199ec65d67e31aba7ae59a",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 71.88535031847134,
      "width": 305.51273885350315,
      "height": 537.1433121019109
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 21.96496815286624,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 443.2929936305732,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-hands-hh3:1:2",
     "sourceFrame": 6,
     "number": 23,
     "src": "assets/companions/ward-reviewed/023-75260cfefa4a.png",
     "sourceSha256": "75260cfefa4a598603bd1a67c91fb0f39ec103d07225778b15c316a9fbe63852",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 73.88216560509554,
      "width": 305.51273885350315,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 21.96496815286624,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 455.27388535031844,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-hands-hh3:1:3",
     "sourceFrame": 7,
     "number": 24,
     "src": "assets/companions/ward-reviewed/024-e962197f6072.png",
     "sourceSha256": "e962197f60728431f49f19cbdbf3ee82122bf4ee3e22124482947989dca6cbd3",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 73.88216560509554,
      "width": 305.51273885350315,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 21.96496815286624,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 359.42675159235665
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "high_five": {
   "src": "assets/companions/ward-reviewed/025-182e17e36609.png",
   "sourceFile": "025-182e17e36609.png",
   "sourceSha256": "182e17e366096394614d70ec46b386034889c90251c5f2a6fe8dfd8d44ab5e35",
   "sourceScale": 0.4348466377821876,
   "scale": 0.4348466377821876,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-hands-hh3:2:0",
     "sourceFrame": 8,
     "number": 25,
     "src": "assets/companions/ward-reviewed/025-182e17e36609.png",
     "sourceSha256": "182e17e366096394614d70ec46b386034889c90251c5f2a6fe8dfd8d44ab5e35",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 337.46178343949043,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 285.54458598726114,
      "y": 73.88216560509554,
      "width": 305.51273885350315,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 459.26751592356686,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:2:1",
     "sourceFrame": 9,
     "number": 26,
     "src": "assets/companions/ward-reviewed/026-bcdb85259186.png",
     "sourceSha256": "bcdb852591864a5dc5f904cde5a28021d433ebeeef0bdbe4c410483984789394",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 341.45541401273886,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 73.88216560509554,
      "width": 305.51273885350315,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 467.25477707006365,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:2:2",
     "sourceFrame": 10,
     "number": 27,
     "src": "assets/companions/ward-reviewed/027-9a937cb1aa6d.png",
     "sourceSha256": "9a937cb1aa6d83495ff934a44b6840ccbbbe9de4ea981fa161009b33ef10b884",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 337.46178343949043,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 73.88216560509554,
      "width": 305.51273885350315,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 457.27070063694265,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:2:3",
     "sourceFrame": 11,
     "number": 28,
     "src": "assets/companions/ward-reviewed/028-5c7c5bf43573.png",
     "sourceSha256": "5c7c5bf435734800d6b0cdb585f81db85a2343ee47285114fe76dfa47a86a802",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 285.54458598726114,
      "y": 73.88216560509554,
      "width": 303.51592356687894,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 303.51592356687894,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 455.27388535031844,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "arm_link": {
   "src": "assets/companions/ward-reviewed/029-7d9fc403c10a.png",
   "sourceFile": "029-7d9fc403c10a.png",
   "sourceSha256": "7d9fc403c10a15235fc02bd12279faecaeabe57a15d526e13c671391faefc0dd",
   "sourceScale": 0.4348466377821876,
   "scale": 0.4348466377821876,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-hands-hh3:3:0",
     "sourceFrame": 12,
     "number": 29,
     "src": "assets/companions/ward-reviewed/029-7d9fc403c10a.png",
     "sourceSha256": "7d9fc403c10a15235fc02bd12279faecaeabe57a15d526e13c671391faefc0dd",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 77.87579617834395,
      "width": 305.51273885350315,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:3:1",
     "sourceFrame": 13,
     "number": 30,
     "src": "assets/companions/ward-reviewed/030-977e5aa82ac8.png",
     "sourceSha256": "977e5aa82ac8938cba68aef5988e09e5eb885afbf50b88fadfe6f38af55679c2",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 285.54458598726114,
      "y": 77.87579617834395,
      "width": 305.51273885350315,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:3:2",
     "sourceFrame": 14,
     "number": 31,
     "src": "assets/companions/ward-reviewed/031-a1a1b2d93e9c.png",
     "sourceSha256": "a1a1b2d93e9c530792982782873362ec03599ae6e9fa585062fde56ce12b2f79",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 285.54458598726114,
      "y": 77.87579617834395,
      "width": 305.51273885350315,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 441.296178343949,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 237.62101910828025,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-hands-hh3:3:3",
     "sourceFrame": 15,
     "number": 32,
     "src": "assets/companions/ward-reviewed/032-be6f2b67e4d0.png",
     "sourceSha256": "be6f2b67e4d03dc5afc5f6ba9abc63ae6cfca756a275317c9fa0b18d5fe96fd4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 77.87579617834395,
      "width": 305.51273885350315,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 305.51273885350315,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 235.62420382165604,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "head_pat": {
   "src": "assets/companions/ward-reviewed/033-e971c0d3fe06.png",
   "sourceFile": "033-e971c0d3fe06.png",
   "sourceSha256": "e971c0d3fe06912f77b1598e913b8a63215eae40acd81a50dc88907f88679113",
   "sourceScale": 0.43480046717837717,
   "scale": 0.43480046717837717,
   "pixelGrid": 1,
   "sourceReferenceHeight": 591.0573248407643,
   "referenceHeight": 591.0573248407643,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-grooming-hh4:0:0",
     "sourceFrame": 0,
     "number": 33,
     "src": "assets/companions/ward-reviewed/033-e971c0d3fe06.png",
     "sourceSha256": "e971c0d3fe06912f77b1598e913b8a63215eae40acd81a50dc88907f88679113",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 83.86624203821655,
      "width": 303.51592356687894,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 17.971337579617835,
      "width": 303.51592356687894,
      "height": 591.0573248407643
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:0:1",
     "sourceFrame": 1,
     "number": 34,
     "src": "assets/companions/ward-reviewed/034-b8ae5ab5e2fd.png",
     "sourceSha256": "b8ae5ab5e2fde4a27142e8d613b48d09e0077329600cefb8493380f29b1f88ce",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 305.51273885350315,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 19.968152866242036,
      "width": 305.51273885350315,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 441.296178343949,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:0:2",
     "sourceFrame": 2,
     "number": 35,
     "src": "assets/companions/ward-reviewed/035-c8e23e31bf21.png",
     "sourceSha256": "c8e23e31bf215bb5c50532a8f1c459810c1e5e6681d449831742fc221e8cd135",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 327.4777070063694,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 275.56050955414014,
      "y": 91.85350318471338,
      "width": 297.52547770700636,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 297.52547770700636,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 435.30573248407643,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 327.4777070063694,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:0:3",
     "sourceFrame": 3,
     "number": 36,
     "src": "assets/companions/ward-reviewed/036-6e1be1a3d1a8.png",
     "sourceSha256": "6e1be1a3d1a84630ead29195b988fb8987fc4dce9e78922c9dc4f013c348cff0",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 85.86305732484075,
      "width": 303.51592356687894,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 303.51592356687894,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "hair_tuck": {
   "src": "assets/companions/ward-reviewed/037-8a2c21d538b6.png",
   "sourceFile": "037-8a2c21d538b6.png",
   "sourceSha256": "8a2c21d538b6d271ab21d8dfd122968be157aeafe853d1933206ac797deeeb9d",
   "sourceScale": 0.43480046717837717,
   "scale": 0.43480046717837717,
   "pixelGrid": 1,
   "sourceReferenceHeight": 591.0573248407643,
   "referenceHeight": 591.0573248407643,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-grooming-hh4:1:0",
     "sourceFrame": 4,
     "number": 37,
     "src": "assets/companions/ward-reviewed/037-8a2c21d538b6.png",
     "sourceSha256": "8a2c21d538b6d271ab21d8dfd122968be157aeafe853d1933206ac797deeeb9d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 81.86942675159236,
      "width": 303.51592356687894,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 17.971337579617835,
      "width": 303.51592356687894,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:1:1",
     "sourceFrame": 5,
     "number": 38,
     "src": "assets/companions/ward-reviewed/038-9253563cacee.png",
     "sourceSha256": "9253563caceeea3a17937ebe7ff4b72c20474a4c009a3a86877db44a100d6335",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 305.51273885350315,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 17.971337579617835,
      "width": 305.51273885350315,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:1:2",
     "sourceFrame": 6,
     "number": 39,
     "src": "assets/companions/ward-reviewed/039-ace8978d7777.png",
     "sourceSha256": "ace8978d77775c4e80dd159894070231dba45d94150edd52c258dacc99938585",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 277.5573248407643,
      "y": 89.85668789808916,
      "width": 297.52547770700636,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 297.52547770700636,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 327.4777070063694,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:1:3",
     "sourceFrame": 7,
     "number": 40,
     "src": "assets/companions/ward-reviewed/040-a7450aab6a40.png",
     "sourceSha256": "a7450aab6a4039e511f27b6acaa216fa3cf3ffbbe4dd56681affa1f3bef1c84b",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 85.86305732484075,
      "width": 303.51592356687894,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 303.51592356687894,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "hair_brush": {
   "src": "assets/companions/ward-reviewed/041-0d4a3f5aee45.png",
   "sourceFile": "041-0d4a3f5aee45.png",
   "sourceSha256": "0d4a3f5aee45f7d6c458484d09a9b3fabd88d0a1035f5ce06d64f38047591c9c",
   "sourceScale": 0.43480046717837717,
   "scale": 0.43480046717837717,
   "pixelGrid": 1,
   "sourceReferenceHeight": 591.0573248407643,
   "referenceHeight": 591.0573248407643,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-grooming-hh4:2:0",
     "sourceFrame": 8,
     "number": 41,
     "src": "assets/companions/ward-reviewed/041-0d4a3f5aee45.png",
     "sourceSha256": "0d4a3f5aee45f7d6c458484d09a9b3fabd88d0a1035f5ce06d64f38047591c9c",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 81.86942675159236,
      "width": 303.51592356687894,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 21.96496815286624,
      "width": 303.51592356687894,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:2:1",
     "sourceFrame": 9,
     "number": 42,
     "src": "assets/companions/ward-reviewed/042-9a7ad42702d1.png",
     "sourceSha256": "9a7ad42702d1d3172b148d294839bb2d80ba2d39beed735fc4716c4e834821b3",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 81.86942675159236,
      "width": 305.51273885350315,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 21.96496815286624,
      "width": 305.51273885350315,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:2:2",
     "sourceFrame": 10,
     "number": 43,
     "src": "assets/companions/ward-reviewed/043-23151580e379.png",
     "sourceSha256": "23151580e37917140d3ec1d74ff7d1b1cae911447efb2d8838efd573494338bd",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 87.85987261146497,
      "width": 303.51592356687894,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 21.96496815286624,
      "width": 303.51592356687894,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:2:3",
     "sourceFrame": 11,
     "number": 44,
     "src": "assets/companions/ward-reviewed/044-ec4a590c1488.png",
     "sourceSha256": "ec4a590c148812e057ace697e1751ebf0a351c5ce102812d1f6a03a9c859c41c",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 303.51592356687894,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 303.51592356687894,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    }
   ],
   "ownedEffects": [
    "comb",
    "ribbon",
    "hairclip"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "cheek_touch": {
   "src": "assets/companions/ward-reviewed/045-fbc66d76ce9c.png",
   "sourceFile": "045-fbc66d76ce9c.png",
   "sourceSha256": "fbc66d76ce9c518a12f4be4c9ea404527d82e47d444eec7fcf74dada41d684a8",
   "sourceScale": 0.43480046717837717,
   "scale": 0.43480046717837717,
   "pixelGrid": 1,
   "sourceReferenceHeight": 591.0573248407643,
   "referenceHeight": 591.0573248407643,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-grooming-hh4:3:0",
     "sourceFrame": 12,
     "number": 45,
     "src": "assets/companions/ward-reviewed/045-fbc66d76ce9c.png",
     "sourceSha256": "fbc66d76ce9c518a12f4be4c9ea404527d82e47d444eec7fcf74dada41d684a8",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 79.87261146496814,
      "width": 303.51592356687894,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 303.51592356687894,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:3:1",
     "sourceFrame": 13,
     "number": 46,
     "src": "assets/companions/ward-reviewed/046-c720620f7c1d.png",
     "sourceSha256": "c720620f7c1d1efd066c436ec95d12c28d58ce08ef64ac2c4b55579ac938d975",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 79.87261146496814,
      "width": 305.51273885350315,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 19.968152866242036,
      "width": 305.51273885350315,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:3:2",
     "sourceFrame": 14,
     "number": 47,
     "src": "assets/companions/ward-reviewed/047-ec9ae8a829e6.png",
     "sourceSha256": "ec9ae8a829e6e4b51a4f7e70fc3857f1a399e1dc9cc781bd0bd9d1751dbf3495",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 277.5573248407643,
      "y": 89.85668789808916,
      "width": 297.52547770700636,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 17.971337579617835,
      "width": 297.52547770700636,
      "height": 589.0605095541401
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 327.4777070063694,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-grooming-hh4:3:3",
     "sourceFrame": 15,
     "number": 48,
     "src": "assets/companions/ward-reviewed/048-ba2aafffa3f3.png",
     "sourceSha256": "ba2aafffa3f3e99d8aad79062347bf9e891e86e3167b4a4f3f925afa601a01e7",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 305.51273885350315,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 305.51273885350315,
      "height": 587.0636942675159
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "coat_tug": {
   "src": "assets/companions/ward-reviewed/049-f50cb1988ccc.png",
   "sourceFile": "049-f50cb1988ccc.png",
   "sourceSha256": "f50cb1988ccc8fcd5677467e3c7d1b36b94e4ddb569e8b12d9703bc286c82f9a",
   "sourceScale": 0.43946494882400344,
   "scale": 0.43946494882400344,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-clothing-hh5:0:0",
     "sourceFrame": 0,
     "number": 49,
     "src": "assets/companions/ward-reviewed/049-f50cb1988ccc.png",
     "sourceSha256": "f50cb1988ccc8fcd5677467e3c7d1b36b94e4ddb569e8b12d9703bc286c82f9a",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:0:1",
     "sourceFrame": 1,
     "number": 50,
     "src": "assets/companions/ward-reviewed/050-561565b925d5.png",
     "sourceSha256": "561565b925d5fd155c76e2b08d1f8304aeebd424962821db9891c38f1b5c30e4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 81.86942675159236,
      "width": 299.5222929936306,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 23.961783439490446,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:0:2",
     "sourceFrame": 2,
     "number": 51,
     "src": "assets/companions/ward-reviewed/051-37df932ccc8c.png",
     "sourceSha256": "37df932ccc8cf724e9b074af8b072c91a5f1a9129d44cd8b84b89eaf73396c83",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 273.5636942675159,
      "y": 93.85031847133757,
      "width": 291.5350318471337,
      "height": 511.18471337579615
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 291.5350318471337,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 323.484076433121,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:0:3",
     "sourceFrame": 3,
     "number": 52,
     "src": "assets/companions/ward-reviewed/052-fe0062d0beb0.png",
     "sourceSha256": "fe0062d0beb065073d44c61b4b2f5b19b27b2e44fbc14a04bfa411a9b1cb51ad",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 281.5509554140127,
      "y": 79.87261146496814,
      "width": 301.5191082802548,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 301.5191082802548,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 359.42675159235665
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "sleeve_tug": {
   "src": "assets/companions/ward-reviewed/053-b213a6c06d0c.png",
   "sourceFile": "053-b213a6c06d0c.png",
   "sourceSha256": "b213a6c06d0cf427cb7d572f0b1c38a2d4e2f3bf19ac35d9c45f8dc3b836dd0f",
   "sourceScale": 0.43946494882400344,
   "scale": 0.43946494882400344,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-clothing-hh5:1:0",
     "sourceFrame": 4,
     "number": 53,
     "src": "assets/companions/ward-reviewed/053-b213a6c06d0c.png",
     "sourceSha256": "b213a6c06d0cf427cb7d572f0b1c38a2d4e2f3bf19ac35d9c45f8dc3b836dd0f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 279.5541401273885,
      "y": 73.88216560509554,
      "width": 299.5222929936306,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 21.96496815286624,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:1:1",
     "sourceFrame": 5,
     "number": 54,
     "src": "assets/companions/ward-reviewed/054-8a9ff87bef8a.png",
     "sourceSha256": "8a9ff87bef8a9fae2c0e9f9f89a15b6dde855eb0b38aa944f04942f119dbaf8a",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 301.5191082802548,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 21.96496815286624,
      "width": 301.5191082802548,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:1:2",
     "sourceFrame": 6,
     "number": 55,
     "src": "assets/companions/ward-reviewed/055-b982e76be6dc.png",
     "sourceSha256": "b982e76be6dc3f7bd3e3e66da728610039b4cf8127831ff5778f7cd009d7652f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 279.5541401273885,
      "y": 87.85987261146497,
      "width": 297.52547770700636,
      "height": 515.1783439490446
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 21.96496815286624,
      "width": 297.52547770700636,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:1:3",
     "sourceFrame": 7,
     "number": 56,
     "src": "assets/companions/ward-reviewed/056-c93e4ec30350.png",
     "sourceSha256": "c93e4ec303506eb3927327b9453b4eac60dab3cf63ceba9cbca1320e52c1f0f2",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 301.5191082802548,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 21.96496815286624,
      "width": 301.5191082802548,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 357.42993630573244
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "button_fix": {
   "src": "assets/companions/ward-reviewed/057-4274f8df3592.png",
   "sourceFile": "057-4274f8df3592.png",
   "sourceSha256": "4274f8df35921d477d227b7610d7d73864934277940d5a812ec1c5356c43e6b1",
   "sourceScale": 0.43946494882400344,
   "scale": 0.43946494882400344,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-clothing-hh5:2:0",
     "sourceFrame": 8,
     "number": 57,
     "src": "assets/companions/ward-reviewed/057-4274f8df3592.png",
     "sourceSha256": "4274f8df35921d477d227b7610d7d73864934277940d5a812ec1c5356c43e6b1",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 339.45859872611464,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 71.88535031847134,
      "width": 299.5222929936306,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 23.961783439490446,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 455.27388535031844,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:2:1",
     "sourceFrame": 9,
     "number": 58,
     "src": "assets/companions/ward-reviewed/058-40fbd345cf65.png",
     "sourceSha256": "40fbd345cf658053d4556a7d0d475ff1505976e3134cba375ac5756757249629",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 327.4777070063694,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 271.5668789808917,
      "y": 75.87898089171973,
      "width": 289.5382165605095,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 23.961783439490446,
      "width": 289.5382165605095,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 433.3089171974522,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 321.4872611464968,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 225.640127388535,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:2:2",
     "sourceFrame": 10,
     "number": 59,
     "src": "assets/companions/ward-reviewed/059-0d2017c37d56.png",
     "sourceSha256": "0d2017c37d56716e12978296323d2209a7c781fd717610862e4ed5355d07ee12",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 275.56050955414014,
      "y": 75.87898089171973,
      "width": 291.5350318471337,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 291.5350318471337,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 437.3025477707006,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 325.4808917197452,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:2:3",
     "sourceFrame": 11,
     "number": 60,
     "src": "assets/companions/ward-reviewed/060-aebe804d8727.png",
     "sourceSha256": "aebe804d872711567813f30cec89eaf5cdc7dc56e4cc3ff4e4a92770649c0dd3",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 303.51592356687894,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 23.961783439490446,
      "width": 303.51592356687894,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 451.28025477707,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "shoulder_pat": {
   "src": "assets/companions/ward-reviewed/061-9f46e2da7476.png",
   "sourceFile": "061-9f46e2da7476.png",
   "sourceSha256": "9f46e2da747644fff72094940a327196685bfd9de3ca656ddf3b3ec6230bcc75",
   "sourceScale": 0.43946494882400344,
   "scale": 0.43946494882400344,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-clothing-hh5:3:0",
     "sourceFrame": 12,
     "number": 61,
     "src": "assets/companions/ward-reviewed/061-9f46e2da7476.png",
     "sourceSha256": "9f46e2da747644fff72094940a327196685bfd9de3ca656ddf3b3ec6230bcc75",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 303.51592356687894,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 333.468152866242,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:3:1",
     "sourceFrame": 13,
     "number": 62,
     "src": "assets/companions/ward-reviewed/062-248e745f0cb3.png",
     "sourceSha256": "248e745f0cb308c61c62cc6091deab71a75d4a43a6a16164e0e5d0d827791972",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 337.46178343949043,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 23.961783439490446,
      "width": 303.51592356687894,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 453.2770700636942,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:3:2",
     "sourceFrame": 14,
     "number": 63,
     "src": "assets/companions/ward-reviewed/063-32d797ff7c3e.png",
     "sourceSha256": "32d797ff7c3e678a591d4451611ad7c1e985734348235d51337df458bec41a23",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 339.45859872611464,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 79.87261146496814,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 299.5222929936306,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 455.27388535031844,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-clothing-hh5:3:3",
     "sourceFrame": 15,
     "number": 64,
     "src": "assets/companions/ward-reviewed/064-2d6bc8b0640c.png",
     "sourceSha256": "2d6bc8b0640ca4f3170ea2452e2b2e7db9f0ec04ba1ba79ff4721a822755da16",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 23.961783439490446,
      "width": 303.51592356687894,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 601.0414012738853
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 359.42675159235665
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "blood_draw": {
   "src": "assets/companions/ward-reviewed/065-a83778bebba5.png",
   "sourceFile": "065-a83778bebba5.png",
   "sourceSha256": "a83778bebba5c58d0216892677f5669788fb166be2c1b3db4ea27985f9f73942",
   "sourceScale": 0.437666522328541,
   "scale": 0.437666522328541,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-medical-hh6:0:0",
     "sourceFrame": 0,
     "number": 65,
     "src": "assets/companions/ward-reviewed/065-a83778bebba5.png",
     "sourceSha256": "a83778bebba5c58d0216892677f5669788fb166be2c1b3db4ea27985f9f73942",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 297.52547770700636,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:0:1",
     "sourceFrame": 1,
     "number": 66,
     "src": "assets/companions/ward-reviewed/066-094f4d4e676d.png",
     "sourceSha256": "094f4d4e676d5420705dc09493ca748c6d8912c549eda8beabb9fc09048e347e",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 297.52547770700636,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-medical-hh6:0:2",
     "sourceFrame": 2,
     "number": 67,
     "src": "assets/companions/ward-reviewed/067-e19f568859f0.png",
     "sourceSha256": "e19f568859f0e06bbec1a6085e12e6e1b4e43f0c3b5ccb56016fea4e83f43485",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-medical-hh6:0:3",
     "sourceFrame": 3,
     "number": 68,
     "src": "assets/companions/ward-reviewed/068-69324d80434a.png",
     "sourceSha256": "69324d80434abc3cb04f4014b0e94dcc62bd0f0cefdf261f1e4ec8595497dce8",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    }
   ],
   "ownedEffects": [
    "syringe",
    "vial",
    "cotton",
    "tourniquet",
    "medical_tray",
    "gloves",
    "antiseptic",
    "swab",
    "gauze",
    "bandage_strip",
    "plaster"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "bandage": {
   "src": "assets/companions/ward-reviewed/069-56ee887786a2.png",
   "sourceFile": "069-56ee887786a2.png",
   "sourceSha256": "56ee887786a29f0e6d60f685bb02ea2f9a5528cd30fd1e84df84c29c29705f53",
   "sourceScale": 0.437666522328541,
   "scale": 0.437666522328541,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-medical-hh6:1:0",
     "sourceFrame": 4,
     "number": 69,
     "src": "assets/companions/ward-reviewed/069-56ee887786a2.png",
     "sourceSha256": "56ee887786a29f0e6d60f685bb02ea2f9a5528cd30fd1e84df84c29c29705f53",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:1:1",
     "sourceFrame": 5,
     "number": 70,
     "src": "assets/companions/ward-reviewed/070-0153ca7ff993.png",
     "sourceSha256": "0153ca7ff99337942f0248d41940f2de257f76a5f7182e40830011120fdde630",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:1:2",
     "sourceFrame": 6,
     "number": 71,
     "src": "assets/companions/ward-reviewed/071-6ccc77cdd743.png",
     "sourceSha256": "6ccc77cdd7430344a3a07bd9ea355fd143b6ec205b5ea6d7dab8b0ed0c52483a",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:1:3",
     "sourceFrame": 7,
     "number": 72,
     "src": "assets/companions/ward-reviewed/072-f3902257c36d.png",
     "sourceSha256": "f3902257c36d95f4768bf96312cd4f5ce578be899d0a7c1118185bd57c2b4140",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    }
   ],
   "ownedEffects": [
    "bandage_strip",
    "plaster",
    "gauze",
    "cotton",
    "swab",
    "antiseptic"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "forehead_check": {
   "src": "assets/companions/ward-reviewed/073-f2d03fd5b6fd.png",
   "sourceFile": "073-f2d03fd5b6fd.png",
   "sourceSha256": "f2d03fd5b6fdc75f3abd18666c7dd2492bf36630d4f9fd7139f6625f1db6ace7",
   "sourceScale": 0.437666522328541,
   "scale": 0.437666522328541,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-medical-hh6:2:0",
     "sourceFrame": 8,
     "number": 73,
     "src": "assets/companions/ward-reviewed/073-f2d03fd5b6fd.png",
     "sourceSha256": "f2d03fd5b6fdc75f3abd18666c7dd2492bf36630d4f9fd7139f6625f1db6ace7",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 295.52866242038215,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 85.86305732484075,
      "y": 25.958598726114648,
      "width": 295.52866242038215,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-medical-hh6:2:1",
     "sourceFrame": 9,
     "number": 74,
     "src": "assets/companions/ward-reviewed/074-51bdca0e9601.png",
     "sourceSha256": "51bdca0e960164ffd51e8084e1697a3f54451b67d1f97e01ae79b450abb2b13d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-medical-hh6:2:2",
     "sourceFrame": 10,
     "number": 75,
     "src": "assets/companions/ward-reviewed/075-db8ea0b33b57.png",
     "sourceSha256": "db8ea0b33b579cf86ed2d1c1b1c2d065b906b0ca6aab1c66f3393c7ef61cb138",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-medical-hh6:2:3",
     "sourceFrame": 11,
     "number": 76,
     "src": "assets/companions/ward-reviewed/076-fa4ee09b5da0.png",
     "sourceSha256": "fa4ee09b5da0646a38f3226f9a59e4213560c70f1fb50208c365c13543481071",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    }
   ],
   "ownedEffects": [
    "thermometer"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "stethoscope": {
   "src": "assets/companions/ward-reviewed/077-c63da02ac88d.png",
   "sourceFile": "077-c63da02ac88d.png",
   "sourceSha256": "c63da02ac88da9f5b9369e9a6bcecd451c44ff67769129cd23530fb19df69c94",
   "sourceScale": 0.437666522328541,
   "scale": 0.437666522328541,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-medical-hh6:3:0",
     "sourceFrame": 12,
     "number": 77,
     "src": "assets/companions/ward-reviewed/077-c63da02ac88d.png",
     "sourceSha256": "c63da02ac88da9f5b9369e9a6bcecd451c44ff67769129cd23530fb19df69c94",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:3:1",
     "sourceFrame": 13,
     "number": 78,
     "src": "assets/companions/ward-reviewed/078-b849410c56d9.png",
     "sourceSha256": "b849410c56d9973fe09eedc05d6cd5e0f6838b108809baaf1d38c37ed16893e1",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:3:2",
     "sourceFrame": 14,
     "number": 79,
     "src": "assets/companions/ward-reviewed/079-f69f32f6e360.png",
     "sourceSha256": "f69f32f6e360c7cd0e3c4df60ecf5381e0032e7409ad5a2fe4a9d646b85b1082",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 295.52866242038215,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 85.86305732484075,
      "y": 25.958598726114648,
      "width": 295.52866242038215,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-medical-hh6:3:3",
     "sourceFrame": 15,
     "number": 80,
     "src": "assets/companions/ward-reviewed/080-39d0c2e63773.png",
     "sourceSha256": "39d0c2e6377339c76fe79b06bdf03fbe882e0de658b9e21737a10823de093322",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 23.961783439490446,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    }
   ],
   "ownedEffects": [
    "stethoscope"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "wrist": {
   "src": "assets/companions/ward-reviewed/081-b95bf934ccff.png",
   "sourceFile": "081-b95bf934ccff.png",
   "sourceSha256": "b95bf934ccffaac32419fae57b2a3c0041d436941885ece1cd8a33e22594617a",
   "sourceScale": 0.43960198622412827,
   "scale": 0.43960198622412827,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-care-h7:0:0",
     "sourceFrame": 0,
     "number": 81,
     "src": "assets/companions/ward-reviewed/081-b95bf934ccff.png",
     "sourceSha256": "b95bf934ccffaac32419fae57b2a3c0041d436941885ece1cd8a33e22594617a",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 291.5350318471337,
      "y": 93.85031847133757,
      "width": 279.5541401273885,
      "height": 517.1751592356687
     },
     "eddie": {
      "x": 107.828025477707,
      "y": 31.94904458598726,
      "width": 279.5541401273885,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 443.2929936305732,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 611.0254777070063
     },
     "hands": {
      "x": 339.45859872611464,
      "y": 379.3949044585987
     },
     "hug": {
      "x": 247.60509554140125,
      "y": 367.4140127388535
     }
    },
    {
     "sourceCell": "pair-care-h7:0:1",
     "sourceFrame": 1,
     "number": 82,
     "src": "assets/companions/ward-reviewed/082-245fae849cb1.png",
     "sourceSha256": "245fae849cb1b980436f7df84cd2e88b0782d6dba3836208667f1499f840b75d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 323.484076433121,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 277.5573248407643,
      "y": 89.85668789808916,
      "width": 279.5541401273885,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 91.85350318471338,
      "y": 31.94904458598726,
      "width": 279.5541401273885,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 427.3184713375796,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 611.0254777070063
     },
     "hands": {
      "x": 325.4808917197452,
      "y": 379.3949044585987
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 367.4140127388535
     }
    },
    {
     "sourceCell": "pair-care-h7:0:2",
     "sourceFrame": 2,
     "number": 83,
     "src": "assets/companions/ward-reviewed/083-021637e6d453.png",
     "sourceSha256": "021637e6d453a5b05ba54c6399c6584ab36ed724e69f7a82156897c0631b2131",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 313.5,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 267.5732484076433,
      "y": 93.85031847133757,
      "width": 273.5636942675159,
      "height": 517.1751592356687
     },
     "eddie": {
      "x": 85.86305732484075,
      "y": 31.94904458598726,
      "width": 273.5636942675159,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 407.3503184713376,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 611.0254777070063
     },
     "hands": {
      "x": 313.5,
      "y": 379.3949044585987
     },
     "hug": {
      "x": 223.64331210191082,
      "y": 367.4140127388535
     }
    },
    {
     "sourceCell": "pair-care-h7:0:3",
     "sourceFrame": 3,
     "number": 84,
     "src": "assets/companions/ward-reviewed/084-8f24233a4734.png",
     "sourceSha256": "8f24233a4734cdc93b94441f5ff78e786e0ec202f7ac48ce9fcfeb345048a7e6",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 307.50955414012736,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 263.57961783439487,
      "y": 93.85031847133757,
      "width": 281.5509554140127,
      "height": 517.1751592356687
     },
     "eddie": {
      "x": 75.87898089171973,
      "y": 31.94904458598726,
      "width": 281.5509554140127,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 409.3471337579618,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 205.67197452229297,
      "y": 611.0254777070063
     },
     "hands": {
      "x": 311.5031847133758,
      "y": 379.3949044585987
     },
     "hug": {
      "x": 217.65286624203821,
      "y": 367.4140127388535
     }
    }
   ],
   "ownedEffects": [
    "tourniquet"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "support": {
   "src": "assets/companions/ward-reviewed/085-f79cc68a8516.png",
   "sourceFile": "085-f79cc68a8516.png",
   "sourceSha256": "f79cc68a8516af1723a9a111ae424f2b2a77b4c6fe71ddd99476a4376abf2f82",
   "sourceScale": 0.43960198622412827,
   "scale": 0.43960198622412827,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-care-h7:1:0",
     "sourceFrame": 4,
     "number": 85,
     "src": "assets/companions/ward-reviewed/085-f79cc68a8516.png",
     "sourceSha256": "f79cc68a8516af1723a9a111ae424f2b2a77b4c6fe71ddd99476a4376abf2f82",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 603.0382165605096,
     "ai": {
      "x": 279.5541401273885,
      "y": 83.86624203821655,
      "width": 303.51592356687894,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 21.96496815286624,
      "width": 303.51592356687894,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 603.0382165605096
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 599.0445859872611
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-care-h7:1:1",
     "sourceFrame": 5,
     "number": 86,
     "src": "assets/companions/ward-reviewed/086-4102991d82bd.png",
     "sourceSha256": "4102991d82bddde59be29e7f6917d86611e128ae06da130d8b4feb4272f3c6e4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 601.0414012738853,
     "ai": {
      "x": 275.56050955414014,
      "y": 93.85031847133757,
      "width": 309.5063694267516,
      "height": 507.1910828025477
     },
     "eddie": {
      "x": 71.88535031847134,
      "y": 23.961783439490446,
      "width": 309.5063694267516,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 441.296178343949,
      "y": 601.0414012738853
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 599.0445859872611
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 369.4108280254777
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-care-h7:1:2",
     "sourceFrame": 6,
     "number": 87,
     "src": "assets/companions/ward-reviewed/087-d12788a4d4e5.png",
     "sourceSha256": "d12788a4d4e543b47b3c9f4b3708109995335e583b0bee49772983b5d738dc24",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 313.5,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 253.59554140127386,
      "y": 83.86624203821655,
      "width": 289.5382165605095,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 61.901273885350314,
      "y": 21.96496815286624,
      "width": 289.5382165605095,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 409.3471337579618,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 599.0445859872611
     },
     "hands": {
      "x": 303.51592356687894,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 207.66878980891718,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-care-h7:1:3",
     "sourceFrame": 7,
     "number": 88,
     "src": "assets/companions/ward-reviewed/088-cfdcfb5cf886.png",
     "sourceSha256": "cfdcfb5cf886e2ae9ada10aa28fc4c1ca790f6e2557c64a57ecaa0d5a18176da",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 317.49363057324837,
     "anchorY": 605.0350318471337,
     "ai": {
      "x": 265.5764331210191,
      "y": 89.85668789808916,
      "width": 301.5191082802548,
      "height": 515.1783439490446
     },
     "eddie": {
      "x": 65.89490445859872,
      "y": 23.961783439490446,
      "width": 301.5191082802548,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 427.3184713375796,
      "y": 605.0350318471337
     },
     "eddieAnchor": {
      "x": 207.66878980891718,
      "y": 599.0445859872611
     },
     "hands": {
      "x": 317.49363057324837,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 217.65286624203821,
      "y": 357.42993630573244
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "face_wipe": {
   "src": "assets/companions/ward-reviewed/089-f38fe0cf6bad.png",
   "sourceFile": "089-f38fe0cf6bad.png",
   "sourceSha256": "f38fe0cf6bade52b654f55747d2b7934530922862ec0a2b2deb1dc0d8d61309d",
   "sourceScale": 0.43960198622412827,
   "scale": 0.43960198622412827,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-care-h7:2:0",
     "sourceFrame": 8,
     "number": 89,
     "src": "assets/companions/ward-reviewed/089-f38fe0cf6bad.png",
     "sourceSha256": "f38fe0cf6bade52b654f55747d2b7934530922862ec0a2b2deb1dc0d8d61309d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 287.54140127388536,
      "y": 75.87898089171973,
      "width": 295.52866242038215,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 91.85350318471338,
      "y": 19.968152866242036,
      "width": 295.52866242038215,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 443.2929936305732,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 229.63375796178343,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-care-h7:2:1",
     "sourceFrame": 9,
     "number": 90,
     "src": "assets/companions/ward-reviewed/090-b00b64f57433.png",
     "sourceSha256": "b00b64f574339eb1e0c2e583d087913fb26af588a93a469b0cdaebcc16371bd2",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 325.4808917197452,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 273.5636942675159,
      "y": 77.87579617834395,
      "width": 291.5350318471337,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 19.968152866242036,
      "width": 291.5350318471337,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 429.3152866242038,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 323.484076433121,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-care-h7:2:2",
     "sourceFrame": 10,
     "number": 91,
     "src": "assets/companions/ward-reviewed/091-a1bb0a33d2e8.png",
     "sourceSha256": "a1bb0a33d2e8f5e71e51b989f129e0c2568e12c0904ca95d5e394418dc6b92a3",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 311.5031847133758,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 261.5828025477707,
      "y": 83.86624203821655,
      "width": 281.5509554140127,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 75.87898089171973,
      "y": 23.961783439490446,
      "width": 281.5509554140127,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 407.3503184713376,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 309.5063694267516,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 217.65286624203821,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-care-h7:2:3",
     "sourceFrame": 11,
     "number": 92,
     "src": "assets/companions/ward-reviewed/092-41f3d7753cd0.png",
     "sourceSha256": "41f3d7753cd0530bd43c4cdb6f6f197bae0f21530a1c1329caa5783f3bcd8afd",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 311.5031847133758,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 261.5828025477707,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 65.89490445859872,
      "y": 19.968152866242036,
      "width": 297.52547770700636,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 415.33757961783436,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 209.6656050955414,
      "y": 603.0382165605096
     },
     "hands": {
      "x": 313.5,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 215.656050955414,
      "y": 357.42993630573244
     }
    }
   ],
   "ownedEffects": [
    "tissue",
    "napkin",
    "towel"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "help_up": {
   "src": "assets/companions/ward-reviewed/093-11219cf9035a.png",
   "sourceFile": "093-11219cf9035a.png",
   "sourceSha256": "11219cf9035a8251ea38e98409fb45be774ab29759811911e77e2c4780953c41",
   "sourceScale": 0.43960198622412827,
   "scale": 0.43960198622412827,
   "pixelGrid": 1,
   "sourceReferenceHeight": 579.076433121019,
   "referenceHeight": 579.076433121019,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-care-h7:3:0",
     "sourceFrame": 12,
     "number": 93,
     "src": "assets/companions/ward-reviewed/093-11219cf9035a.png",
     "sourceSha256": "11219cf9035a8251ea38e98409fb45be774ab29759811911e77e2c4780953c41",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 343.452229299363,
     "anchorY": 599.0445859872611,
     "ai": {
      "x": 287.54140127388536,
      "y": 227.63694267515922,
      "width": 313.5,
      "height": 371.40764331210187
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 19.968152866242036,
      "width": 313.5,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 475.2420382165605,
      "y": 599.0445859872611
     },
     "eddieAnchor": {
      "x": 209.6656050955414,
      "y": 595.0509554140127
     },
     "hands": {
      "x": 341.45541401273886,
      "y": 367.4140127388535
     },
     "hug": {
      "x": 237.62101910828025,
      "y": 353.4363057324841
     }
    },
    {
     "sourceCell": "pair-care-h7:3:1",
     "sourceFrame": 13,
     "number": 94,
     "src": "assets/companions/ward-reviewed/094-938a79d83bf3.png",
     "sourceSha256": "938a79d83bf3a206b19dbea67cf66af6566612a4d1af877f1592e194c032c852",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 599.0445859872611,
     "ai": {
      "x": 273.5636942675159,
      "y": 159.7452229299363,
      "width": 293.53184713375794,
      "height": 439.2993630573248
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 25.958598726114648,
      "width": 293.53184713375794,
      "height": 571.0891719745223
     },
     "aiAnchor": {
      "x": 461.2643312101911,
      "y": 599.0445859872611
     },
     "eddieAnchor": {
      "x": 199.68152866242036,
      "y": 597.0477707006369
     },
     "hands": {
      "x": 323.484076433121,
      "y": 369.4108280254777
     },
     "hug": {
      "x": 225.640127388535,
      "y": 357.42993630573244
     }
    },
    {
     "sourceCell": "pair-care-h7:3:2",
     "sourceFrame": 14,
     "number": 95,
     "src": "assets/companions/ward-reviewed/095-b0d7ee8fbde9.png",
     "sourceSha256": "b0d7ee8fbde98e7746e6156ab0466b92f3dd130263dbc05fd793463a492b028f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 307.50955414012736,
     "anchorY": 599.0445859872611,
     "ai": {
      "x": 261.5828025477707,
      "y": 91.85350318471338,
      "width": 297.52547770700636,
      "height": 507.1910828025477
     },
     "eddie": {
      "x": 63.89808917197452,
      "y": 19.968152866242036,
      "width": 297.52547770700636,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 419.3312101910828,
      "y": 599.0445859872611
     },
     "eddieAnchor": {
      "x": 195.68789808917197,
      "y": 597.0477707006369
     },
     "hands": {
      "x": 311.5031847133758,
      "y": 367.4140127388535
     },
     "hug": {
      "x": 213.6592356687898,
      "y": 355.4331210191083
     }
    },
    {
     "sourceCell": "pair-care-h7:3:3",
     "sourceFrame": 15,
     "number": 96,
     "src": "assets/companions/ward-reviewed/096-f2e09dc1b4ca.png",
     "sourceSha256": "f2e09dc1b4ca0d8f22687073d9e0aa117c2defc7dd89e9ed8139dc8d98e15af4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 305.51273885350315,
     "anchorY": 599.0445859872611,
     "ai": {
      "x": 255.59235668789808,
      "y": 89.85668789808916,
      "width": 303.51592356687894,
      "height": 509.18789808917194
     },
     "eddie": {
      "x": 55.910828025477706,
      "y": 21.96496815286624,
      "width": 303.51592356687894,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 417.3343949044586,
      "y": 599.0445859872611
     },
     "eddieAnchor": {
      "x": 193.69108280254775,
      "y": 597.0477707006369
     },
     "hands": {
      "x": 307.50955414012736,
      "y": 367.4140127388535
     },
     "hug": {
      "x": 207.66878980891718,
      "y": 355.4331210191083
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": [
     3,
     2,
     1,
     0
    ],
    "touch": 1,
    "hold": 2,
    "release": [
     2,
     3
    ],
    "prepare": 0
   }
  },
  "hug": {
   "src": "assets/companions/ward-reviewed/097-375904e19a7d.png",
   "sourceFile": "097-375904e19a7d.png",
   "sourceSha256": "375904e19a7d284457b6dba2b1bcc6ac959fa8d34923183e829ab77795f6625e",
   "sourceScale": 0.43604486498227424,
   "scale": 0.43604486498227424,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-affection-hfinal1:0:0",
     "sourceFrame": 0,
     "number": 97,
     "src": "assets/companions/ward-reviewed/097-375904e19a7d.png",
     "sourceSha256": "375904e19a7d284457b6dba2b1bcc6ac959fa8d34923183e829ab77795f6625e",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 75.87898089171973,
      "width": 299.5222929936306,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:0:1",
     "sourceFrame": 1,
     "number": 98,
     "src": "assets/companions/ward-reviewed/098-8f29ef9b5911.png",
     "sourceSha256": "8f29ef9b59115b3fea74aec6f10d9ab92b7b9fb4e4d308176e5ee24d9a22c9e9",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 75.87898089171973,
      "width": 303.51592356687894,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:0:2",
     "sourceFrame": 2,
     "number": 99,
     "src": "assets/companions/ward-reviewed/099-63fa4ecb9081.png",
     "sourceSha256": "63fa4ecb90814f45385f00460aed0bef744d2ae914c903644db312aac39d3767",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 301.5191082802548,
     "anchorY": 613.0222929936306,
     "ai": {
      "x": 263.57961783439487,
      "y": 93.85031847133757,
      "width": 273.5636942675159,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 273.5636942675159,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 375.4012738853503,
      "y": 613.0222929936306
     },
     "eddieAnchor": {
      "x": 227.63694267515922,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 309.5063694267516,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 219.6496815286624,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:0:3",
     "sourceFrame": 3,
     "number": 100,
     "src": "assets/companions/ward-reviewed/100-45940d959759.png",
     "sourceSha256": "45940d9597592351851b5fd627d196e15429319556dde793279eb9aa42210de4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 75.87898089171973,
      "width": 303.51592356687894,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "side_hug": {
   "src": "assets/companions/ward-reviewed/101-09d13e3ad76d.png",
   "sourceFile": "101-09d13e3ad76d.png",
   "sourceSha256": "09d13e3ad76d9327147d2469e365c95955f2cd1ebc04e3fd96ac2902f37ac0da",
   "sourceScale": 0.43604486498227424,
   "scale": 0.43604486498227424,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-affection-hfinal1:1:0",
     "sourceFrame": 4,
     "number": 101,
     "src": "assets/companions/ward-reviewed/101-09d13e3ad76d.png",
     "sourceSha256": "09d13e3ad76d9327147d2469e365c95955f2cd1ebc04e3fd96ac2902f37ac0da",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 75.87898089171973,
      "width": 299.5222929936306,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 227.63694267515922,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:1:1",
     "sourceFrame": 5,
     "number": 102,
     "src": "assets/companions/ward-reviewed/102-69a4c423a0a0.png",
     "sourceSha256": "69a4c423a0a0a19004eb747525212fc5ac8b722c0ab56a6dca5d3ae6b4ceef70",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 79.87261146496814,
      "width": 303.51592356687894,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 227.63694267515922,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:1:2",
     "sourceFrame": 6,
     "number": 103,
     "src": "assets/companions/ward-reviewed/103-3bdc7162f166.png",
     "sourceSha256": "3bdc7162f1661f5d4596304881a5366d5a0a0cdc6ed6d09f2890f126dac8e8eb",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 277.5573248407643,
      "y": 95.84713375796179,
      "width": 295.52866242038215,
      "height": 515.1783439490446
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 295.52866242038215,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 437.3025477707006,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 227.63694267515922,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 327.4777070063694,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:1:3",
     "sourceFrame": 7,
     "number": 104,
     "src": "assets/companions/ward-reviewed/104-fd6243f801e4.png",
     "sourceSha256": "fd6243f801e44c3d7824a254d8457e749ce6ffa66f55dbf697f18ec0d82404e7",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 75.87898089171973,
      "width": 303.51592356687894,
      "height": 535.1464968152866
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 225.640127388535,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "hand_hold": {
   "src": "assets/companions/ward-reviewed/105-c1b0562d1685.png",
   "sourceFile": "105-c1b0562d1685.png",
   "sourceSha256": "c1b0562d16853ef48c799349c4294cd4e6ca7c36e4a40805a93de2f8b3c89aa6",
   "sourceScale": 0.43604486498227424,
   "scale": 0.43604486498227424,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-affection-hfinal1:2:0",
     "sourceFrame": 8,
     "number": 105,
     "src": "assets/companions/ward-reviewed/105-c1b0562d1685.png",
     "sourceSha256": "c1b0562d16853ef48c799349c4294cd4e6ca7c36e4a40805a93de2f8b3c89aa6",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 297.52547770700636,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 225.640127388535,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:2:1",
     "sourceFrame": 9,
     "number": 106,
     "src": "assets/companions/ward-reviewed/106-ab76f5bbb4cb.png",
     "sourceSha256": "ab76f5bbb4cb75e80e647b27166cd9dcadc6b79a2306b3535f744fbe911e52d0",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 77.87579617834395,
      "width": 301.5191082802548,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 301.5191082802548,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:2:2",
     "sourceFrame": 10,
     "number": 107,
     "src": "assets/companions/ward-reviewed/107-7130cd11ab2b.png",
     "sourceSha256": "7130cd11ab2b502dc07661f7b85cd8bc2f5826987edaa411202b9e02ed2987f8",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 225.640127388535,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:2:3",
     "sourceFrame": 11,
     "number": 108,
     "src": "assets/companions/ward-reviewed/108-f0dcf9392b79.png",
     "sourceSha256": "f0dcf9392b79162f3ccc0e148c4676e9042847336695215e6b956a5cee7fe142",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "pinky": {
   "src": "assets/companions/ward-reviewed/109-6ff4089ffca7.png",
   "sourceFile": "109-6ff4089ffca7.png",
   "sourceSha256": "6ff4089ffca7c35d24e645d9a79110e742fcca7c1b3329e7bcc1706726312d4c",
   "sourceScale": 0.43604486498227424,
   "scale": 0.43604486498227424,
   "pixelGrid": 1,
   "sourceReferenceHeight": 583.0700636942674,
   "referenceHeight": 583.0700636942674,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-affection-hfinal1:3:0",
     "sourceFrame": 12,
     "number": 109,
     "src": "assets/companions/ward-reviewed/109-6ff4089ffca7.png",
     "sourceSha256": "6ff4089ffca7c35d24e645d9a79110e742fcca7c1b3329e7bcc1706726312d4c",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 299.5222929936306,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 27.955414012738853,
      "width": 299.5222929936306,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 225.640127388535,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:3:1",
     "sourceFrame": 13,
     "number": 110,
     "src": "assets/companions/ward-reviewed/110-57348cee851a.png",
     "sourceSha256": "57348cee851af024f6abdeff6487d0cfaf77b2cd89eddcb4d839ff8a221176ef",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 79.87261146496814,
      "width": 303.51592356687894,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:3:2",
     "sourceFrame": 14,
     "number": 111,
     "src": "assets/companions/ward-reviewed/111-793092f4668a.png",
     "sourceSha256": "793092f4668a3bfea2206f46e5d34d3e10036682158d0870b17e7d587a092511",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 531.1528662420382
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 225.640127388535,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-affection-hfinal1:3:3",
     "sourceFrame": 15,
     "number": 112,
     "src": "assets/companions/ward-reviewed/112-365c0bebdfd0.png",
     "sourceSha256": "365c0bebdfd004a7f702d05e7da33fca0c9cb29b6aff78b7f1617cfb16ff79f9",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 77.87579617834395,
      "width": 303.51592356687894,
      "height": 533.1496815286624
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 223.64331210191082,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     1,
     0,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "back_to_back": {
   "src": "assets/companions/ward-reviewed/113-0b08fb62b45f.png",
   "sourceFile": "113-0b08fb62b45f.png",
   "sourceSha256": "0b08fb62b45f8684595db543451937c6643695dafddd20b3850ef79b7fb4b0bd",
   "sourceScale": 0.4398444681171864,
   "scale": 0.4398444681171864,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-quiet-h10:0:0",
     "sourceFrame": 0,
     "number": 113,
     "src": "assets/companions/ward-reviewed/113-0b08fb62b45f.png",
     "sourceSha256": "0b08fb62b45f8684595db543451937c6643695dafddd20b3850ef79b7fb4b0bd",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 83.86624203821655,
      "width": 297.52547770700636,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:0:1",
     "sourceFrame": 1,
     "number": 114,
     "src": "assets/companions/ward-reviewed/114-be8387fc85fa.png",
     "sourceSha256": "be8387fc85faaf8f60d45ea21e672d0c3c59b76125b1c0f4eea6db8a85630bed",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 277.5573248407643,
      "y": 87.85987261146497,
      "width": 263.57961783439487,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 101.8375796178344,
      "y": 25.958598726114648,
      "width": 263.57961783439487,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 439.2993630573248,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 321.4872611464968,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:0:2",
     "sourceFrame": 2,
     "number": 115,
     "src": "assets/companions/ward-reviewed/115-57d1bd9ffa06.png",
     "sourceSha256": "57d1bd9ffa067c71955adab0ae7e29dae60ed2cfa4059ddf5c65ac578bd77536",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 297.52547770700636,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 263.57961783439487,
      "y": 91.85350318471338,
      "width": 233.62738853503183,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 109.8248407643312,
      "y": 25.958598726114648,
      "width": 233.62738853503183,
      "height": 583.0700636942674
     },
     "aiAnchor": {
      "x": 389.3789808917197,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 205.67197452229297,
      "y": 609.0286624203821
     },
     "hands": {
      "x": 303.51592356687894,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:0:3",
     "sourceFrame": 3,
     "number": 116,
     "src": "assets/companions/ward-reviewed/116-e917f3cb453a.png",
     "sourceSha256": "e917f3cb453af848e37bed7e468df7e14d8058348beaf9c2c5a082e3713667c9",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 83.86624203821655,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 363.4203821656051
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "cup_clink": {
   "src": "assets/companions/ward-reviewed/117-7cbf268a9e9a.png",
   "sourceFile": "117-7cbf268a9e9a.png",
   "sourceSha256": "7cbf268a9e9ae9ca2436563f293b60e98bd2154e53188e4a6c8ab28b461ad540",
   "sourceScale": 0.4398444681171864,
   "scale": 0.4398444681171864,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-quiet-h10:1:0",
     "sourceFrame": 4,
     "number": 117,
     "src": "assets/companions/ward-reviewed/117-7cbf268a9e9a.png",
     "sourceSha256": "7cbf268a9e9ae9ca2436563f293b60e98bd2154e53188e4a6c8ab28b461ad540",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 277.5573248407643,
      "y": 83.86624203821655,
      "width": 303.51592356687894,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 25.958598726114648,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-quiet-h10:1:1",
     "sourceFrame": 5,
     "number": 118,
     "src": "assets/companions/ward-reviewed/118-0e10c562f9bd.png",
     "sourceSha256": "0e10c562f9bd562cb6a06ef857c9dda39aa162c8fb14555afe93875145eec0e2",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 277.5573248407643,
      "y": 87.85987261146497,
      "width": 311.5031847133758,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 71.88535031847134,
      "y": 27.955414012738853,
      "width": 311.5031847133758,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 211.6624203821656,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:1:2",
     "sourceFrame": 6,
     "number": 119,
     "src": "assets/companions/ward-reviewed/119-838f04e7a80a.png",
     "sourceSha256": "838f04e7a80a6cdc0f811091104355cd9ee313d2bb69c0372f27d3880d492474",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 277.5573248407643,
      "y": 83.86624203821655,
      "width": 305.51273885350315,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 73.88216560509554,
      "y": 27.955414012738853,
      "width": 305.51273885350315,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 215.656050955414,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 227.63694267515922,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:1:3",
     "sourceFrame": 7,
     "number": 120,
     "src": "assets/companions/ward-reviewed/120-55662e78c5b6.png",
     "sourceSha256": "55662e78c5b606c4815da09609e1eedabcf389fd68d9975ba32b5b19c39d4203",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 329.47452229299364,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 83.86624203821655,
      "width": 309.5063694267516,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 73.88216560509554,
      "y": 25.958598726114648,
      "width": 309.5063694267516,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 213.6592356687898,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 363.4203821656051
     }
    }
   ],
   "ownedEffects": [
    "cup",
    "tea",
    "water_glass"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "listen_together": {
   "src": "assets/companions/ward-reviewed/121-ee71f54b078f.png",
   "sourceFile": "121-ee71f54b078f.png",
   "sourceSha256": "ee71f54b078f81ea12c026206e967a0396054fb220759d20d8709f43cbb3a5c1",
   "sourceScale": 0.4398444681171864,
   "scale": 0.4398444681171864,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-quiet-h10:2:0",
     "sourceFrame": 8,
     "number": 121,
     "src": "assets/companions/ward-reviewed/121-ee71f54b078f.png",
     "sourceSha256": "ee71f54b078f81ea12c026206e967a0396054fb220759d20d8709f43cbb3a5c1",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 85.86305732484075,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 27.955414012738853,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:2:1",
     "sourceFrame": 9,
     "number": 122,
     "src": "assets/companions/ward-reviewed/122-1c0d64efee1e.png",
     "sourceSha256": "1c0d64efee1edbc4d1c24ecb3b0798a7f54a6f2c10ccc2cdddc4440a884b3e3d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 279.5541401273885,
      "y": 81.86942675159236,
      "width": 305.51273885350315,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 77.87579617834395,
      "y": 27.955414012738853,
      "width": 305.51273885350315,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 217.65286624203821,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:2:2",
     "sourceFrame": 10,
     "number": 123,
     "src": "assets/companions/ward-reviewed/123-176ac72de5e6.png",
     "sourceSha256": "176ac72de5e62a3c791abfd497bbfc1fe64e8c95b4eed8ed4d816cc75d08eaf7",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 277.5573248407643,
      "y": 89.85668789808916,
      "width": 305.51273885350315,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 75.87898089171973,
      "y": 27.955414012738853,
      "width": 305.51273885350315,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:2:3",
     "sourceFrame": 11,
     "number": 124,
     "src": "assets/companions/ward-reviewed/124-3caf192d2ec7.png",
     "sourceSha256": "3caf192d2ec7099a629f779519fa7682ee9b5bbc56173a78ea5e3e794f7e4f90",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 611.0254777070063,
     "ai": {
      "x": 281.5509554140127,
      "y": 85.86305732484075,
      "width": 303.51592356687894,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 27.955414012738853,
      "width": 303.51592356687894,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 611.0254777070063
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "secret_whisper": {
   "src": "assets/companions/ward-reviewed/125-0847642b57ef.png",
   "sourceFile": "125-0847642b57ef.png",
   "sourceSha256": "0847642b57ef71c080a0823130ed0e69ced2479c865f851aaeaef38dd0af9bb4",
   "sourceScale": 0.4398444681171864,
   "scale": 0.4398444681171864,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-quiet-h10:3:0",
     "sourceFrame": 12,
     "number": 125,
     "src": "assets/companions/ward-reviewed/125-0847642b57ef.png",
     "sourceSha256": "0847642b57ef71c080a0823130ed0e69ced2479c865f851aaeaef38dd0af9bb4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 87.85987261146497,
      "width": 303.51592356687894,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 27.955414012738853,
      "width": 303.51592356687894,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:3:1",
     "sourceFrame": 13,
     "number": 126,
     "src": "assets/companions/ward-reviewed/126-4f27c7b31c6d.png",
     "sourceSha256": "4f27c7b31c6de1f5224e5d876ab41c459df2a4fb5560df98853e4883d6747415",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 87.85987261146497,
      "width": 293.53184713375794,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 85.86305732484075,
      "y": 29.952229299363054,
      "width": 293.53184713375794,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 443.2929936305732,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 329.47452229299364,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:3:2",
     "sourceFrame": 14,
     "number": 127,
     "src": "assets/companions/ward-reviewed/127-0bc6f1927fd0.png",
     "sourceSha256": "0bc6f1927fd0285617671480d9f7f53fdfac53f9b639cb4fb8a4376ffadea679",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 319.4904458598726,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 271.5668789808917,
      "y": 89.85668789808916,
      "width": 283.54777070063693,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 31.94904458598726,
      "width": 283.54777070063693,
      "height": 573.0859872611464
     },
     "aiAnchor": {
      "x": 425.32165605095537,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 211.6624203821656,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 319.4904458598726,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 225.640127388535,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-quiet-h10:3:3",
     "sourceFrame": 15,
     "number": 128,
     "src": "assets/companions/ward-reviewed/128-48e95b9f9a16.png",
     "sourceSha256": "48e95b9f9a162038b192fa705001cdcd34ad14aaed784ac6b5dc9f7b598d6eb8",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 283.54777070063693,
      "y": 87.85987261146497,
      "width": 305.51273885350315,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 79.87261146496814,
      "y": 27.955414012738853,
      "width": 305.51273885350315,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 377.3980891719745
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "share_book": {
   "src": "assets/companions/ward-reviewed/129-c8f306c18a87.png",
   "sourceFile": "129-c8f306c18a87.png",
   "sourceSha256": "c8f306c18a87b768622afa7e4d1b1918e24faa15b0868c4ad8a23f061e927b3f",
   "sourceScale": 0.43924248717207315,
   "scale": 0.43924248717207315,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-sharing-hh9:0:0",
     "sourceFrame": 0,
     "number": 129,
     "src": "assets/companions/ward-reviewed/129-c8f306c18a87.png",
     "sourceSha256": "c8f306c18a87b768622afa7e4d1b1918e24faa15b0868c4ad8a23f061e927b3f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 297.52547770700636,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 447.28662420382165,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:0:1",
     "sourceFrame": 1,
     "number": 130,
     "src": "assets/companions/ward-reviewed/130-1ecd9697ded1.png",
     "sourceSha256": "1ecd9697ded1acda0df49c5bbd637b7b5d321a1c2fd1f583f5d2019d8308d7ac",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 335.4649681528662,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 279.5541401273885,
      "y": 83.86624203821655,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 449.28343949044586,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:0:2",
     "sourceFrame": 2,
     "number": 131,
     "src": "assets/companions/ward-reviewed/131-431b12aabbe9.png",
     "sourceSha256": "431b12aabbe9828df887b40a2b46ae95b159bcfb0c7b2d43cdb56fd4fbc25c12",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 275.56050955414014,
      "y": 89.85668789808916,
      "width": 291.5350318471337,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 291.5350318471337,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 439.2993630573248,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 225.640127388535,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 325.4808917197452,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:0:3",
     "sourceFrame": 3,
     "number": 132,
     "src": "assets/companions/ward-reviewed/132-947e9e79cd9a.png",
     "sourceSha256": "947e9e79cd9aba2595cb2ec028b8914e57c7cf6ffd94e2a5ab9abe2bdd9c636d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 609.0286624203821,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 609.0286624203821
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 607.0318471337579
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    }
   ],
   "ownedEffects": [
    "book",
    "page",
    "bookmark"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "serve_tea": {
   "src": "assets/companions/ward-reviewed/133-65d6e73bd833.png",
   "sourceFile": "133-65d6e73bd833.png",
   "sourceSha256": "65d6e73bd8331a08ded9b468b15d96b2e332619d3d674225189c93f02413335d",
   "sourceScale": 0.43924248717207315,
   "scale": 0.43924248717207315,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-sharing-hh9:1:0",
     "sourceFrame": 4,
     "number": 133,
     "src": "assets/companions/ward-reviewed/133-65d6e73bd833.png",
     "sourceSha256": "65d6e73bd8331a08ded9b468b15d96b2e332619d3d674225189c93f02413335d",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:1:1",
     "sourceFrame": 5,
     "number": 134,
     "src": "assets/companions/ward-reviewed/134-66e7ed6b287f.png",
     "sourceSha256": "66e7ed6b287f26b04878537404a8e60841950eb2a37e138d78086ff07a5c193c",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 299.5222929936306,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 219.6496815286624,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:1:2",
     "sourceFrame": 6,
     "number": 135,
     "src": "assets/companions/ward-reviewed/135-fde2cf16e0ab.png",
     "sourceSha256": "fde2cf16e0abc1f481768af61619efc8b2db43dd5746bdb5c7f1de95253bb453",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 331.4713375796178,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 275.56050955414014,
      "y": 83.86624203821655,
      "width": 291.5350318471337,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 291.5350318471337,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 441.296178343949,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 325.4808917197452,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 229.63375796178343,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:1:3",
     "sourceFrame": 7,
     "number": 136,
     "src": "assets/companions/ward-reviewed/136-9cc47763b820.png",
     "sourceSha256": "9cc47763b820dd9c546431fde6cb167c63f05a3c9635888bceb886f0257a727f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 333.468152866242,
     "anchorY": 607.0318471337579,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 299.5222929936306,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 445.28980891719743,
      "y": 607.0318471337579
     },
     "eddieAnchor": {
      "x": 221.6464968152866,
      "y": 605.0350318471337
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    }
   ],
   "ownedEffects": [
    "tea",
    "cup",
    "pour"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "shared_cake": {
   "src": "assets/companions/ward-reviewed/137-abb2155669bb.png",
   "sourceFile": "137-abb2155669bb.png",
   "sourceSha256": "abb2155669bbc81b245bb9b495ba836b68da094a99fc8057a469a7645ceb1d1b",
   "sourceScale": 0.43924248717207315,
   "scale": 0.43924248717207315,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-sharing-hh9:2:0",
     "sourceFrame": 8,
     "number": 137,
     "src": "assets/companions/ward-reviewed/137-abb2155669bb.png",
     "sourceSha256": "abb2155669bbc81b245bb9b495ba836b68da094a99fc8057a469a7645ceb1d1b",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 305.1578436118726,
     "anchorY": 583,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 299.5222929936306,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 410.82893450635385,
      "y": 583
     },
     "eddieAnchor": {
      "x": 199.4867527173913,
      "y": 583
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:2:1",
     "sourceFrame": 9,
     "number": 138,
     "src": "assets/companions/ward-reviewed/138-3cdb1cc34abe.png",
     "sourceSha256": "3cdb1cc34abee1cad060533027af4ffe551dfd1b20eeaacdca40c1e389079da9",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 304.7456344923868,
     "anchorY": 583,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 299.5222929936306,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 410.72102161100196,
      "y": 583
     },
     "eddieAnchor": {
      "x": 198.7702473737716,
      "y": 583
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:2:2",
     "sourceFrame": 10,
     "number": 139,
     "src": "assets/companions/ward-reviewed/139-51e18f04cb3c.png",
     "sourceSha256": "51e18f04cb3cda8df4084319b830b9e2043d7d8017d9596ae59e1ec2e6e3539f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 304.9644872375739,
     "anchorY": 583,
     "ai": {
      "x": 279.5541401273885,
      "y": 81.86942675159236,
      "width": 297.52547770700636,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 410.8732876712329,
      "y": 583
     },
     "eddieAnchor": {
      "x": 199.05568680391494,
      "y": 583
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:2:3",
     "sourceFrame": 11,
     "number": 140,
     "src": "assets/companions/ward-reviewed/140-a1f52af2b163.png",
     "sourceSha256": "a1f52af2b163e595ae64535156d0300f67cdc679ddeca8d012dd443ae931f9aa",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 304.7702040969147,
     "anchorY": 583,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 299.5222929936306,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 581.0732484076433
     },
     "aiAnchor": {
      "x": 410.7761998041136,
      "y": 583
     },
     "eddieAnchor": {
      "x": 198.76420838971583,
      "y": 583
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 363.4203821656051
     }
    }
   ],
   "ownedEffects": [
    "cake",
    "crumbs",
    "fork",
    "spoon",
    "strawberry"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "paper_pass": {
   "src": "assets/companions/ward-reviewed/141-6b69c8e7f9e8.png",
   "sourceFile": "141-6b69c8e7f9e8.png",
   "sourceSha256": "6b69c8e7f9e896f47ca4ce9c9aae53ef347f03c6c47278d0f4d94ab700347fdf",
   "sourceScale": 0.43924248717207315,
   "scale": 0.43924248717207315,
   "pixelGrid": 1,
   "sourceReferenceHeight": 581.0732484076433,
   "referenceHeight": 581.0732484076433,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-sharing-hh9:3:0",
     "sourceFrame": 12,
     "number": 141,
     "src": "assets/companions/ward-reviewed/141-6b69c8e7f9e8.png",
     "sourceSha256": "6b69c8e7f9e896f47ca4ce9c9aae53ef347f03c6c47278d0f4d94ab700347fdf",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 301.45986798315755,
     "anchorY": 551,
     "ai": {
      "x": 281.5509554140127,
      "y": 81.86942675159236,
      "width": 297.52547770700636,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 401.4923492349235,
      "y": 551
     },
     "eddieAnchor": {
      "x": 201.42738673139158,
      "y": 551
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:3:1",
     "sourceFrame": 13,
     "number": 142,
     "src": "assets/companions/ward-reviewed/142-8da5290a31f7.png",
     "sourceSha256": "8da5290a31f7b75caf509504288253e3dd9de4e238959b8b128050ef60806374",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 301.4001892101231,
     "anchorY": 551,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 299.5222929936306,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 299.5222929936306,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 401.5554887218045,
      "y": 551
     },
     "eddieAnchor": {
      "x": 201.24488969844163,
      "y": 551
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:3:2",
     "sourceFrame": 14,
     "number": 143,
     "src": "assets/companions/ward-reviewed/143-b54cc8c88ac6.png",
     "sourceSha256": "b54cc8c88ac64b88b378c04c584dee32b6a22862b825ff79286a26b749f18918",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 301.50726154153875,
     "anchorY": 551,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 297.52547770700636,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 83.86624203821655,
      "y": 25.958598726114648,
      "width": 297.52547770700636,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 401.5283698589012,
      "y": 551
     },
     "eddieAnchor": {
      "x": 201.48615322417626,
      "y": 551
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-sharing-hh9:3:3",
     "sourceFrame": 15,
     "number": 144,
     "src": "assets/companions/ward-reviewed/144-8fe82564155f.png",
     "sourceSha256": "8fe82564155f29dd962d8304933935f27d97cf7ffd9d13344d115bcbb4159b15",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 301.4935422031449,
     "anchorY": 551,
     "ai": {
      "x": 281.5509554140127,
      "y": 83.86624203821655,
      "width": 301.5191082802548,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 81.86942675159236,
      "y": 25.958598726114648,
      "width": 301.5191082802548,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 401.570653811389,
      "y": 551
     },
     "eddieAnchor": {
      "x": 201.41643059490085,
      "y": 551
     },
     "hands": {
      "x": 333.468152866242,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 361.42356687898086
     }
    }
   ],
   "ownedEffects": [
    "paper",
    "crane"
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "dance_pair": {
   "src": "assets/companions/ward-reviewed/145-c07760a44fcb.png",
   "sourceFile": "145-c07760a44fcb.png",
   "sourceSha256": "c07760a44fcb4dde0a3f03cb5029194a944031fd5b6eb11ff6577cb4fad5ccd2",
   "sourceScale": 0.4410526165148493,
   "scale": 0.4410526165148493,
   "pixelGrid": 1,
   "sourceReferenceHeight": 577.0796178343949,
   "referenceHeight": 577.0796178343949,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-movement-hh8:0:0",
     "sourceFrame": 0,
     "number": 145,
     "src": "assets/companions/ward-reviewed/145-c07760a44fcb.png",
     "sourceSha256": "c07760a44fcb4dde0a3f03cb5029194a944031fd5b6eb11ff6577cb4fad5ccd2",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 327.73570940064496,
     "anchorY": 558,
     "ai": {
      "x": 285.54458598726114,
      "y": 75.87898089171973,
      "width": 287.54140127388536,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 287.54140127388536,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 432.6146314428228,
      "y": 558
     },
     "eddieAnchor": {
      "x": 222.8567873584671,
      "y": 558
     },
     "hands": {
      "x": 333.468152866242,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 237.62101910828025,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-movement-hh8:0:1",
     "sourceFrame": 1,
     "number": 146,
     "src": "assets/companions/ward-reviewed/146-78b8fc3126bd.png",
     "sourceSha256": "78b8fc3126bd31cd88f5d9abe0dc2fec7a1096ebd6849e3c2dd6e86c7d4614ae",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 326.2515546954206,
     "anchorY": 559,
     "ai": {
      "x": 285.54458598726114,
      "y": 75.87898089171973,
      "width": 291.5350318471337,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 291.5350318471337,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 431.5033582089552,
      "y": 558
     },
     "eddieAnchor": {
      "x": 220.99975118188604,
      "y": 559
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-movement-hh8:0:2",
     "sourceFrame": 2,
     "number": 147,
     "src": "assets/companions/ward-reviewed/147-94769cf27678.png",
     "sourceSha256": "94769cf27678656a20b706b3a0594be715502a9f339dfa053c3535448e4f59c5",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 306.53893721600457,
     "anchorY": 558,
     "ai": {
      "x": 273.5636942675159,
      "y": 85.86305732484075,
      "width": 273.5636942675159,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 273.5636942675159,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 406.02885482416593,
      "y": 556
     },
     "eddieAnchor": {
      "x": 207.04901960784315,
      "y": 558
     },
     "hands": {
      "x": 321.4872611464968,
      "y": 375.4012738853503
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-movement-hh8:0:3",
     "sourceFrame": 3,
     "number": 148,
     "src": "assets/companions/ward-reviewed/148-7d28dc3fc7cc.png",
     "sourceSha256": "7d28dc3fc7ccb8257caa3cfa04590e9fdd670e1464fff0a2685d6cb9e8c8e39e",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 328.60851226332363,
     "anchorY": 559,
     "ai": {
      "x": 285.54458598726114,
      "y": 79.87261146496814,
      "width": 291.5350318471337,
      "height": 525.1624203821656
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 291.5350318471337,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 434.80513878469617,
      "y": 557
     },
     "eddieAnchor": {
      "x": 222.4118857419511,
      "y": 559
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "stretch_together": {
   "src": "assets/companions/ward-reviewed/149-126a31d0dbea.png",
   "sourceFile": "149-126a31d0dbea.png",
   "sourceSha256": "126a31d0dbeacbc6cba3c1995b7bba03b812efd3b3d0d5d8a357a910eda84919",
   "sourceScale": 0.4410526165148493,
   "scale": 0.4410526165148493,
   "pixelGrid": 1,
   "sourceReferenceHeight": 577.0796178343949,
   "referenceHeight": 577.0796178343949,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-movement-hh8:1:0",
     "sourceFrame": 4,
     "number": 149,
     "src": "assets/companions/ward-reviewed/149-126a31d0dbea.png",
     "sourceSha256": "126a31d0dbeacbc6cba3c1995b7bba03b812efd3b3d0d5d8a357a910eda84919",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 325.72467562058387,
     "anchorY": 584,
     "ai": {
      "x": 287.54140127388536,
      "y": 73.88216560509554,
      "width": 291.5350318471337,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 23.961783439490446,
      "width": 291.5350318471337,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 426.910447761194,
      "y": 583
     },
     "eddieAnchor": {
      "x": 224.53890347997373,
      "y": 584
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-movement-hh8:1:1",
     "sourceFrame": 5,
     "number": 150,
     "src": "assets/companions/ward-reviewed/150-e844983660b5.png",
     "sourceSha256": "e844983660b59400f98a35e27acc6bfca95bf5de7850a1df1dcac7abef300fa4",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 326.9640344882109,
     "anchorY": 583,
     "ai": {
      "x": 287.54140127388536,
      "y": 73.88216560509554,
      "width": 293.53184713375794,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 23.961783439490446,
      "width": 293.53184713375794,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 428.8644146228598,
      "y": 583
     },
     "eddieAnchor": {
      "x": 225.06365435356201,
      "y": 583
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-movement-hh8:1:2",
     "sourceFrame": 6,
     "number": 151,
     "src": "assets/companions/ward-reviewed/151-a3b85bfadbc4.png",
     "sourceSha256": "a3b85bfadbc40634730d25be3e7d79d129f19dd6a05ebe96833fce11a6476b99",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 303.48065780202916,
     "anchorY": 584,
     "ai": {
      "x": 281.5509554140127,
      "y": 79.87261146496814,
      "width": 285.54458598726114,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 23.961783439490446,
      "width": 285.54458598726114,
      "height": 579.076433121019
     },
     "aiAnchor": {
      "x": 402.4647084612012,
      "y": 584
     },
     "eddieAnchor": {
      "x": 204.49660714285713,
      "y": 584
     },
     "hands": {
      "x": 331.4713375796178,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 237.62101910828025,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-movement-hh8:1:3",
     "sourceFrame": 7,
     "number": 152,
     "src": "assets/companions/ward-reviewed/152-4a4e2bd9e2f7.png",
     "sourceSha256": "4a4e2bd9e2f77ca38d7b1a679cea478934b3b8d5b54b9cf22127cdb8869d4996",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 326.3590842267513,
     "anchorY": 584,
     "ai": {
      "x": 287.54140127388536,
      "y": 75.87898089171973,
      "width": 295.52866242038215,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 91.85350318471338,
      "y": 23.961783439490446,
      "width": 295.52866242038215,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 428.68364055299537,
      "y": 584
     },
     "eddieAnchor": {
      "x": 224.03452790050727,
      "y": 584
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 359.42675159235665
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "balance_support": {
   "src": "assets/companions/ward-reviewed/153-4cf7651b7305.png",
   "sourceFile": "153-4cf7651b7305.png",
   "sourceSha256": "4cf7651b7305c20c5e63b56b85d7463adf5a0c23fdda3490a1cc650b3432bcef",
   "sourceScale": 0.4410526165148493,
   "scale": 0.4410526165148493,
   "pixelGrid": 1,
   "sourceReferenceHeight": 577.0796178343949,
   "referenceHeight": 577.0796178343949,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-movement-hh8:2:0",
     "sourceFrame": 8,
     "number": 153,
     "src": "assets/companions/ward-reviewed/153-4cf7651b7305.png",
     "sourceSha256": "4cf7651b7305c20c5e63b56b85d7463adf5a0c23fdda3490a1cc650b3432bcef",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 326.17511741959936,
     "anchorY": 591,
     "ai": {
      "x": 287.54140127388536,
      "y": 81.86942675159236,
      "width": 293.53184713375794,
      "height": 523.1656050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 293.53184713375794,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 433.1410538970146,
      "y": 591
     },
     "eddieAnchor": {
      "x": 219.20918094218416,
      "y": 591
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-movement-hh8:2:1",
     "sourceFrame": 9,
     "number": 154,
     "src": "assets/companions/ward-reviewed/154-84e649a492c1.png",
     "sourceSha256": "84e649a492c190c7ad0bef1f58fd175e575d917c2cbd77438f3ddcee8a0d4404",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 328.84602154038635,
     "anchorY": 591,
     "ai": {
      "x": 287.54140127388536,
      "y": 77.87579617834395,
      "width": 291.5350318471337,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 291.5350318471337,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 438.26534431137725,
      "y": 591
     },
     "eddieAnchor": {
      "x": 219.4266987693954,
      "y": 591
     },
     "hands": {
      "x": 337.46178343949043,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-movement-hh8:2:2",
     "sourceFrame": 10,
     "number": 155,
     "src": "assets/companions/ward-reviewed/155-de0742395a5f.png",
     "sourceSha256": "de0742395a5fa93dd05caaa8c58a323ebc8fec85f06d7eeb9c8d70fc5c007251",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 324.8680303721559,
     "anchorY": 591,
     "ai": {
      "x": 285.54458598726114,
      "y": 75.87898089171973,
      "width": 291.5350318471337,
      "height": 529.156050955414
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 291.5350318471337,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 430.3970640887934,
      "y": 591
     },
     "eddieAnchor": {
      "x": 219.3389966555184,
      "y": 591
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 361.42356687898086
     }
    },
    {
     "sourceCell": "pair-movement-hh8:2:3",
     "sourceFrame": 11,
     "number": 156,
     "src": "assets/companions/ward-reviewed/156-e3d3718feed2.png",
     "sourceSha256": "e3d3718feed244d8f9d9033c84d05e4ef5ce6eaaa6af25a49967e04a5a082e08",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 326.17746177429206,
     "anchorY": 591,
     "ai": {
      "x": 289.5382165605095,
      "y": 77.87579617834395,
      "width": 293.53184713375794,
      "height": 527.1592356687897
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 293.53184713375794,
      "height": 577.0796178343949
     },
     "aiAnchor": {
      "x": 432.9943775100402,
      "y": 591
     },
     "eddieAnchor": {
      "x": 219.3605460385439,
      "y": 591
     },
     "hands": {
      "x": 339.45859872611464,
      "y": 373.4044585987261
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 361.42356687898086
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  },
  "forehead_rest": {
   "src": "assets/companions/ward-reviewed/157-0d8385d2ab64.png",
   "sourceFile": "157-0d8385d2ab64.png",
   "sourceSha256": "0d8385d2ab64a14cb156e0d50984e4ae89d17ea2dc1a7d6ffdb79810e5c1c88f",
   "sourceScale": 0.4410526165148493,
   "scale": 0.4410526165148493,
   "pixelGrid": 1,
   "sourceReferenceHeight": 577.0796178343949,
   "referenceHeight": 577.0796178343949,
   "targetHeight": 254,
   "fps": 3.5,
   "loop": true,
   "mirrorWithFacing": false,
   "frames": [
    {
     "sourceCell": "pair-movement-hh8:3:0",
     "sourceFrame": 12,
     "number": 157,
     "src": "assets/companions/ward-reviewed/157-0d8385d2ab64.png",
     "sourceSha256": "0d8385d2ab64a14cb156e0d50984e4ae89d17ea2dc1a7d6ffdb79810e5c1c88f",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 324.17385189698183,
     "anchorY": 584,
     "ai": {
      "x": 285.54458598726114,
      "y": 81.86942675159236,
      "width": 289.5382165605095,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 289.5382165605095,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 420.8606505771249,
      "y": 584
     },
     "eddieAnchor": {
      "x": 227.48705321683877,
      "y": 583
     },
     "hands": {
      "x": 335.4649681528662,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 239.61783439490443,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-movement-hh8:3:1",
     "sourceFrame": 13,
     "number": 158,
     "src": "assets/companions/ward-reviewed/158-2575d91e2a6d.png",
     "sourceSha256": "2575d91e2a6d5bd87a3f37f7daa8df1f35e3cd8a5d049c06da3fc7bfeacac884",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 324.21483271038386,
     "anchorY": 584,
     "ai": {
      "x": 277.5573248407643,
      "y": 85.86305732484075,
      "width": 279.5541401273885,
      "height": 517.1751592356687
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 279.5541401273885,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 420.9472134595163,
      "y": 584
     },
     "eddieAnchor": {
      "x": 227.4824519612514,
      "y": 583
     },
     "hands": {
      "x": 325.4808917197452,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 233.62738853503183,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-movement-hh8:3:2",
     "sourceFrame": 14,
     "number": 159,
     "src": "assets/companions/ward-reviewed/159-429de1b319c1.png",
     "sourceSha256": "429de1b319c13e43bfcd6702b481b99e43b371200706c2a7e5230d05d677f469",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 324.1625306166393,
     "anchorY": 584,
     "ai": {
      "x": 277.5573248407643,
      "y": 83.86624203821655,
      "width": 275.56050955414014,
      "height": 519.171974522293
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 275.56050955414014,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 420.7945492662474,
      "y": 584
     },
     "eddieAnchor": {
      "x": 227.53051196703123,
      "y": 583
     },
     "hands": {
      "x": 323.484076433121,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 231.63057324840764,
      "y": 359.42675159235665
     }
    },
    {
     "sourceCell": "pair-movement-hh8:3:3",
     "sourceFrame": 15,
     "number": 160,
     "src": "assets/companions/ward-reviewed/160-1976b9589760.png",
     "sourceSha256": "1976b958976060417ffbf86eb964006d7e362798c0367216aceca528d21582f9",
     "x": 0,
     "y": 0,
     "w": 627,
     "h": 627,
     "anchorX": 324.315416857678,
     "anchorY": 584,
     "ai": {
      "x": 289.5382165605095,
      "y": 81.86942675159236,
      "width": 293.53184713375794,
      "height": 521.1687898089172
     },
     "eddie": {
      "x": 93.85031847133757,
      "y": 25.958598726114648,
      "width": 293.53184713375794,
      "height": 575.0828025477707
     },
     "aiAnchor": {
      "x": 421.2302052785924,
      "y": 584
     },
     "eddieAnchor": {
      "x": 227.40062843676355,
      "y": 584
     },
     "hands": {
      "x": 339.45859872611464,
      "y": 371.40764331210187
     },
     "hug": {
      "x": 241.61464968152865,
      "y": 359.42675159235665
     }
    }
   ],
   "aiSide": "right",
   "phaseMap": {
    "reach": 0,
    "touch": [
     0,
     1
    ],
    "hold": 2,
    "squeeze": [
     1,
     2
    ],
    "sway": [
     1,
     2
    ],
    "release": [
     2,
     3
    ],
    "prepare": 0,
    "support": 1,
    "tourniquet": 1,
    "clean": 1,
    "insert": 1,
    "draw": 2,
    "withdraw": 2,
    "press": 2,
    "wrap": 3
   }
  }
 }
});
