import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TitleBlockContent } from '../../../../../core/models/lesson-block.model';

@Component({
  selector: 'app-title-block',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-2">
      <div *ngIf="!readOnly; else viewMode">
        <input type="text" [(ngModel)]="content.text" (blur)="onChange()"
               class="w-full text-2xl font-bold border-none border-b-2 border-transparent focus:border-primary-500 focus:ring-0 px-0 placeholder-slate-300"
               placeholder="Heading Text">
        <div class="flex gap-2 mt-2">
            <button *ngFor="let level of ['h1', 'h2', 'h3']"
                (click)="setLevel(level)"
                [class.bg-primary-100]="content.level === level"
                [class.text-primary-700]="content.level === level"
                class="text-xs px-2 py-1 rounded hover:bg-slate-100">
                {{ level.toUpperCase() }}
            </button>
        </div>
      </div>
      
      <ng-template #viewMode>
        <h1 *ngIf="content.level === 'h1'" class="text-3xl font-bold text-slate-900">{{ content.text }}</h1>
        <h2 *ngIf="content.level === 'h2'" class="text-2xl font-bold text-slate-800">{{ content.text }}</h2>
        <h3 *ngIf="content.level === 'h3'" class="text-xl font-bold text-slate-800">{{ content.text }}</h3>
      </ng-template>
    </div>
  `
})
export class TitleBlockComponent {
  @Input() content!: TitleBlockContent;
  @Input() readOnly = false;
  @Output() contentChange = new EventEmitter<TitleBlockContent>();

  onChange() {
    this.contentChange.emit(this.content);
  }

  setLevel(level: any) {
    this.content.level = level;
    this.onChange();
  }
}
