/** Pointer trajectory guard for an already opened, adjacent desktop submenu. */
export interface AimPoint {x:number;y:number}
export interface AimRect {left:number;right:number;top:number;bottom:number}
export const AIM_MAX_MS=300;
export const AIM_IDLE_MS=100;
const TOLERANCE=8;

export function headsTowardPanel(origin:AimPoint,point:AimPoint,panel:AimRect):boolean {
  const edge=origin.x<panel.left?panel.left:origin.x>panel.right?panel.right:origin.x;
  const distance=edge-origin.x;
  if(Math.abs(distance)<1)return false;
  const fraction=(point.x-origin.x)/distance;
  if(fraction<=0||fraction>1)return false;
  const upper=origin.y+(panel.top-TOLERANCE-origin.y)*fraction;
  const lower=origin.y+(panel.bottom+TOLERANCE-origin.y)*fraction;
  return point.y>=upper&&point.y<=lower;
}

type Sample={point:AimPoint;group:string;at:number};
type Pending={origin:AimPoint;active:string;started:number};
export type AimDecision={kind:'switch'}|{kind:'hold';delay:number}|{kind:'keep'};

/** Pure state machine: no DOM, listener, timer or framework dependency. */
export class MenuAim {
  private last:Sample|null=null;
  private pending:Pending|null=null;
  reset():void{this.last=null;this.pending=null;}
  seed(point:AimPoint,group:string,at:number):void{this.reset();this.last={point,group,at};}

  move(point:AimPoint,candidate:string|null,active:string,panel:AimRect|null,at:number):AimDecision {
    if(!candidate){this.reset();return {kind:'keep'};}
    if(candidate===active){this.seed(point,active,at);return {kind:'keep'};}
    const last=this.last;
    let hold=this.pending;
    this.last={point,group:candidate,at};
    if(!hold&&last?.group===active&&at-last.at<=AIM_IDLE_MS)hold={origin:last.point,active,started:at};
    const remaining=hold?AIM_MAX_MS-(at-hold.started):0;
    if(hold&&hold.active===active&&panel&&last&&at-last.at<=AIM_IDLE_MS&&remaining>0
      && headsTowardPanel(hold.origin,point,panel)
      && Math.abs(point.x-hold.origin.x)>Math.abs(last.point.x-hold.origin.x)){
      this.pending=hold;
      return {kind:'hold',delay:Math.min(AIM_IDLE_MS,remaining)};
    }
    this.pending=null;
    return {kind:'switch'};
  }
}
