import {drawers} from './workshop/drawers.js'
export function exhibit(id,t,k,stage){
 const drawer=drawers[id]
 if(!drawer)throw new RangeError('Unknown drawer '+id)
 const controls={b:.5,c:.5,mode:false,...stage.controls,k}
 // Share the Blood easing function with all reversible mechanisms. Individual
 // solvers retain linear wall time for quantities such as travel or acceleration.
 return drawer.draw({...stage,controls,mechanicalPhase:stage.pose(t)},t,k)
}
