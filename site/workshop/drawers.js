import {pottery} from './pottery.js'
import {zoetrope} from './zoetrope.js'
import {sculpture} from './sculpture.js'
import {arch} from './arch.js'
import * as C from './cabinet.js'
import * as M from './machines.js'
import * as W from './worlds.js'
import * as I from './illusions.js'
import * as S from './stories.js'
// Controls name the two secondary edits and the reversible inspection action.
export const drawers = Object.fromEntries([
 [1,C.lamp,'Elbow throw','Tin depth','Show lid plane'],
 [2,C.lighthouse,'Lens sectors','Beam spread','Watch from boat'],
 [3,pottery,'Neck width','Foot width','Overlay original profile'],
 [4,C.moth,'Pleat depth','Wing contour','Flatten crease pattern'],
 [5,C.rain,'Middle gutter','Lower gutter','Trace water route'],
 [6,C.fossil,'Spiral turns','Septum spacing','Expose chamber walls'],
 [7,C.theater,'Selected cam','Ship phase','Inspect backstage'],
 [8,C.vine,'Obstacle position','Obstacle radius','Compare second light'],
 [9,C.mask,'Eyelid opening','Mouth asymmetry','Inspect profile'],
 [10,arch,'Stone thickness','Stone count','Remove keystone'],
 [11,M.type,'Middle wire offset','End wire offset','Show target shadow'],
 [12,M.gears,'Peck phase','Follower throw','Plot speed ratio'],
 [13,M.tram,'Retraction cue','Tunnel height','Mark tunnel clearance'],
 [14,M.sorter,'Gate height','Cam eccentricity','Mark gate height'],
 [15,M.moon,'Counterweight mass','Target elevation','View eclipse'],
 [16,M.race,'Other track bend','Gravity','Finish-line camera'],
 [17,M.chair,'Opening angle','Mail-slot width','Show mail slot'],
 [18,M.knit,'Release course','Pattern shift','Drop selected stitch'],
 [19,M.ferry,'Pulley ratio','Clearance marker','Mark safe departure'],
 [20,M.handoff,'Second arm phase','Transfer instant','Show grip gap'],
 [21,W.winters,'Wind direction','Snowfall','Overlay first winter'],
 [22,W.river,'Initial bend','Flood intensity','Overlay old channels'],
 [23,W.glacier,'Tooth width','Ice pressure','Melt ice sheet'],
 [24,W.paint,'Scraper x','Scraper height','Mark tool edge'],
 [25,W.tide,'Second saddle','Tide offset','Inspect crossings'],
 [26,W.avalanche,'Trench position','Diversion','Overlay original tracks'],
 [27,W.orchard,'Pruned branch','Bench position','Show shade samples'],
 [28,W.coral,'Current direction','Season phase','Reveal current history'],
 [29,W.kiln,'Glaze distortion','Mark position','Compare unfired lip'],
 [30,W.ice,'Second eruption','Layer thickness','Reveal ash dates'],
 [31,I.alley,'Eye height','Wall relief','Align painted fish'],
 [32,I.room,'Near corner depth','Inspection angle','Look through peephole'],
 [33,I.slices,'Spine curvature','Tail tilt','Reveal withheld slices'],
 [34,I.material,'Relief depth','Grain contrast','Carve surface relief'],
 [35,zoetrope,'Selected pose','Pose correction','Single shutter view'],
 [36,I.mirror,'Flower phase','Petal palette','Swap vessel for spoon'],
 [37,I.map,'Local crease','Crease correction','Connect landmarks'],
 [38,I.plates,'Rear plate shift','Plate spacing','View transmitted mask'],
 [39,I.glass,'Window offset','Pane pattern','Overlay noon mosaic'],
 [40,sculpture,'Beak length','Rear paw cut','Show third projection'],
 [41,S.steps,'Bench position','Second departure','Inspect footprints above'],
 [42,S.magician,'Camera track','Swap cue','Watch audience shot'],
 [43,S.elevator,'Flue offset','Cabin viewpoint','Cut away back walls'],
 [44,S.market,'Case width','Crockery position','Mark closed-case limit'],
 [45,S.train,'Scenery spacing','Sun direction','Look through train window'],
 [46,S.handles,'Vessel type','Attachment height','Inspect finger clearance'],
 [47,S.street,'Bridge position','Human viewpoint','Follow the beetle'],
 [48,S.apartment,'Second sweep','Third sweep','Watch continuous shot'],
 [49,S.bridge,'Pencil lever','Target rise','Overlay target trace'],
 [50,S.noon,'Tower depth','Sound speed','Hide tower and wave']
].map(([id,draw,b,c,mode])=>[id,{draw,b,c,mode}]))
