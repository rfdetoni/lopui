import {AfterViewInit,Directive,ElementRef,EventEmitter,Input,NgZone,OnChanges,OnDestroy,Output,inject} from '@angular/core';
import {MenuAim} from './menu-aim';

const DESKTOP='(min-width: 921px) and (hover: hover) and (pointer: fine)';

/**
 * Standard adjacent disclosure behavior. The host owns open state, permissions,
 * click/keyboard actions and placement. Triggers use data-lop-menu-group and
 * aria-controls; panels must be descendants of this directive's element.
 */
@Directive({selector:'[lopuiMenuAim]',standalone:true})
export class LopMenuAimDirective implements AfterViewInit,OnChanges,OnDestroy {
  @Input('lopuiMenuAim') active:string|null=null;
  @Output() readonly lopuiMenuAimChange=new EventEmitter<string>();
  private readonly host=inject(ElementRef<HTMLElement>).nativeElement;
  private readonly zone=inject(NgZone);
  private readonly aim=new MenuAim();
  private timer?:ReturnType<typeof setTimeout>;
  private media?:MediaQueryList;

  ngAfterViewInit():void{
    const win=this.host.ownerDocument.defaultView;
    if(!win||!win.matchMedia)return;
    this.media=win.matchMedia(DESKTOP);
    this.zone.runOutsideAngular(()=>{
      this.host.addEventListener('pointermove',this.move,{passive:true});
      this.host.addEventListener('pointerleave',this.cancel,{passive:true});
      this.host.addEventListener('pointerdown',this.cancel,{passive:true});
      this.host.addEventListener('focusin',this.cancel);
      this.host.addEventListener('keydown',this.cancel);
      this.host.addEventListener('scroll',this.cancel,true);
      win.addEventListener('resize',this.cancel,{passive:true});
      win.addEventListener('blur',this.cancel);
      this.media?.addEventListener('change',this.cancel);
    });
  }
  ngOnChanges():void{this.cancel();}
  ngOnDestroy():void{
    this.cancel();
    this.host.removeEventListener('pointermove',this.move);
    this.host.removeEventListener('pointerleave',this.cancel);
    this.host.removeEventListener('pointerdown',this.cancel);
    this.host.removeEventListener('focusin',this.cancel);
    this.host.removeEventListener('keydown',this.cancel);
    this.host.removeEventListener('scroll',this.cancel,true);
    const win=this.host.ownerDocument.defaultView;
    win?.removeEventListener('resize',this.cancel);
    win?.removeEventListener('blur',this.cancel);
    this.media?.removeEventListener('change',this.cancel);
  }
  private clearTimer():void{
    if(this.timer!==undefined){clearTimeout(this.timer);this.timer=undefined;}
  }
  private readonly cancel=():void=>{this.clearTimer();this.aim.reset();};
  private triggerFor(id:string):HTMLButtonElement|undefined{
    return Array.from(this.host.querySelectorAll<HTMLButtonElement>('button[data-lop-menu-group]'))
      .find(button=>button.dataset['lopMenuGroup']===id);
  }
  private panelFor(id:string):HTMLElement|null{
    const controls=this.triggerFor(id)?.getAttribute('aria-controls');
    const panel=controls?this.host.ownerDocument.getElementById(controls):null;
    return panel&&this.host.contains(panel)&&!panel.hidden&&panel.getClientRects().length>0?panel:null;
  }
  private readonly move=(event:PointerEvent):void=>{
    const active=this.active;
    if(!active||!this.media?.matches||event.pointerType!=='mouse'||event.buttons!==0){
      this.cancel();return;
    }
    const panel=this.panelFor(active);
    if(!panel||panel.contains(this.host.ownerDocument.activeElement)){this.cancel();return;}
    const target=event.target;
    const trigger=target instanceof Element?target.closest<HTMLButtonElement>('button[data-lop-menu-group]'):null;
    const candidate=trigger&&!trigger.disabled&&this.host.contains(trigger)?trigger.dataset['lopMenuGroup']??null:null;
    this.clearTimer();
    const point={x:event.clientX,y:event.clientY};
    const rect=candidate&&candidate!==active?panel.getBoundingClientRect():null;
    // Inline menus (even in wide layouts) have no competing adjacent edge.
    if(rect){
      const activeRect=this.triggerFor(active)?.getBoundingClientRect();
      if(!activeRect||(rect.left<activeRect.right-1&&rect.right>activeRect.left+1)){this.aim.reset();return;}
    }
    const decision=this.aim.move(point,candidate,active,rect,performance.now());
    if(!candidate||decision.kind==='keep')return;
    const activate=()=>{
      this.timer=undefined;
      this.aim.reset();
      if(this.active!==active||!this.media?.matches||!trigger?.isConnected||trigger.disabled
        ||!this.host.contains(trigger)||!this.panelFor(active)
        ||panel.contains(this.host.ownerDocument.activeElement))return;
      this.zone.run(()=>this.lopuiMenuAimChange.emit(candidate));
    };
    if(decision.kind==='hold')this.timer=setTimeout(activate,decision.delay);
    else activate();
  };
}
