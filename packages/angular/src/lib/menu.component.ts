import {ChangeDetectionStrategy,Component,ElementRef,EventEmitter,HostListener,Input,OnChanges,Output,inject,signal} from '@angular/core';
import {LopMenuAimDirective} from './menu-aim.directive';

export interface LopMenuItem {readonly id:string;readonly label:string;readonly disabled?:boolean}
export interface LopMenuGroup {readonly id:string;readonly label:string;readonly items:readonly LopMenuItem[]}

/** Only display destinations already permitted by the host. */
@Component({
  selector:'lopui-menu',
  standalone:true,
  imports:[LopMenuAimDirective],
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    <nav class="menu" [class.has-open]="openGroup()!==null" [attr.aria-label]="label"
      [lopuiMenuAim]="openGroup()" (lopuiMenuAimChange)="preview($event)">
      @for(group of groups;track group.id;let index=$index){
        <section class="group">
          <button type="button" class="trigger" [style.grid-row]="index+1"
            [attr.data-lop-menu-group]="group.id" [attr.aria-expanded]="openGroup()===group.id"
            [attr.aria-controls]="panelId(index)" [class.selected]="openGroup()===group.id"
            (click)="toggle(group.id)">
            <span>{{group.label}}</span><span class="chevron" aria-hidden="true">›</span>
          </button>
          <div class="panel" [id]="panelId(index)" [hidden]="openGroup()!==group.id"
            [style.grid-row]="'1 / span '+groups.length" [attr.aria-label]="group.label">
            <p class="panel-title">{{group.label}}</p>
            @for(item of group.items;track item.id){
              <button type="button" class="item" [disabled]="item.disabled===true"
                [attr.aria-current]="activeId===item.id?'page':null"
                (click)="choose(group.id,item)">{{item.label}}</button>
            }
          </div>
        </section>
      }
    </nav>
  `,
  styles:[`
    :host{display:block;min-width:0}
    .menu{display:grid;align-content:start;gap:4px;min-width:0}
    .group{display:grid;gap:4px;min-width:0}
    button{display:flex;align-items:center;gap:8px;text-align:start;font:inherit;
      min-height:44px;width:100%;box-sizing:border-box;padding:8px 12px;
      color:var(--lp-body,#314a54);background:transparent;border:1px solid transparent;
      border-radius:var(--lp-control-radius,8px);cursor:pointer;overflow-wrap:anywhere}
    button:disabled{opacity:.6;cursor:default}
    button:focus-visible{outline:var(--lp-focus,2px solid #006f68);outline-offset:-2px}
    button:not(:disabled):hover,.trigger.selected,.item[aria-current=page]{
      background:var(--lp-accent-subtle,#e5f8f1);color:var(--lp-accent-dark,#006f68)}
    .trigger{justify-content:space-between;font-weight:650}
    .chevron{flex:none;font-size:1.3em;transition:transform 140ms ease}
    .trigger.selected .chevron{transform:rotate(90deg)}
    .panel{display:grid;align-content:start;gap:4px;min-width:0;padding:8px;
      border:1px solid var(--lp-border,#ccdee5);border-radius:var(--lp-radius,12px);
      background:var(--lp-surface,#fff)}
    .panel[hidden]{display:none}
    .panel-title{margin:0;padding:6px 12px;font-size:.8rem;font-weight:650;color:var(--lp-muted,#516c78)}
    @media(min-width:921px) and (hover:hover) and (pointer:fine){
      .menu.has-open{grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:0;align-items:start}
      .group{display:contents}
      .trigger{grid-column:1}
      .panel{grid-column:2;align-self:start;max-height:70dvh;overflow-y:auto;overscroll-behavior:contain}
      .trigger.selected .chevron{transform:none}
    }
    @media(prefers-reduced-motion:reduce){.chevron{transition:none}}
  `]
})
export class LopMenuComponent implements OnChanges {
  private static serial=0;
  private readonly serial=++LopMenuComponent.serial;
  private readonly host=inject(ElementRef<HTMLElement>).nativeElement;
  @Input({required:true}) groups:readonly LopMenuGroup[]=[];
  @Input() label='Navegação';
  @Input() activeId:string|null=null;
  @Output() readonly selected=new EventEmitter<string>();
  readonly openGroup=signal<string|null>(null);
  panelId(index:number):string{return 'lopui-menu-'+this.serial+'-'+index;}
  ngOnChanges():void{
    if(!this.groups.some(group=>group.id===this.openGroup()))this.openGroup.set(null);
  }
  toggle(id:string):void{this.openGroup.set(this.openGroup()===id?null:id);}
  preview(id:string):void{
    if(this.openGroup()&&this.groups.some(group=>group.id===id))this.openGroup.set(id);
  }
  choose(group:string,item:LopMenuItem):void{
    if(item.disabled)return;
    this.close(true,group);
    this.selected.emit(item.id);
  }
  private close(restore:boolean,id=this.openGroup()):void{
    if(!id)return;
    this.openGroup.set(null);
    if(restore)Array.from(this.host.querySelectorAll<HTMLButtonElement>('button[data-lop-menu-group]'))
      .find(button=>button.dataset['lopMenuGroup']===id)?.focus();
  }
  @HostListener('keydown.escape',['$event'])
  escape(event:KeyboardEvent):void{
    if(!this.openGroup())return;
    event.stopPropagation();event.preventDefault();this.close(true);
  }
  @HostListener('document:pointerdown',['$event'])
  outside(event:PointerEvent):void{
    if(this.openGroup()&&event.target instanceof Node&&!this.host.contains(event.target))this.close(false);
  }
}
