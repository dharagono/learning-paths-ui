import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TextBlockContent } from '../../../../../core/models/lesson-block.model';

@Component({
  selector: 'app-text-block',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="prose max-w-none">
      <div *ngIf="!readOnly; else viewMode">
        <!-- Header with Source Toggle -->
        <div class="flex justify-end mb-2">
            <button (click)="toggleSource()" class="text-xs text-blue-600 hover:text-blue-800 font-medium pt-1">
                {{ showSource ? 'Visual Editor' : 'Edit HTML Source' }}
            </button>
        </div>

        <div *ngIf="!showSource; else sourceMode">
            <div 
              class="w-full min-h-[100px] p-3 border rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white"
              [innerHTML]="content.html"
              contenteditable="true"
              (blur)="onBlur($event)"
              role="textbox"
              style="outline: none;">
            </div>
            <p class="text-xs text-slate-400 mt-1">Rich text enabled. Paste text or image.</p>
        </div>

        <ng-template #sourceMode>
            <textarea 
                [(ngModel)]="content.html" 
                (blur)="onSourceBlur()"
                class="w-full min-h-[150px] p-3 border rounded-lg font-mono text-sm bg-slate-50 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Paste raw HTML here..."></textarea>
            <p class="text-xs text-slate-400 mt-1">Raw HTML mode.</p>
        </ng-template>
      </div>
      
      <ng-template #viewMode>
        <div [innerHTML]="content.html"></div>
      </ng-template>
    </div>
  `
})
export class TextBlockComponent {
  @Input() content!: TextBlockContent;
  @Input() readOnly = false;
  @Output() contentChange = new EventEmitter<TextBlockContent>();

  showSource = false;

  toggleSource() {
    this.showSource = !this.showSource;
  }

  onBlur(event: any) {
    const html = event.target.innerHTML;
    this.content.html = html;
    this.contentChange.emit(this.content);
  }

  onSourceBlur() {
    this.contentChange.emit(this.content);
  }
}
