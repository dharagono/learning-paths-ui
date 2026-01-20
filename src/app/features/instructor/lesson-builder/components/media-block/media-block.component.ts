import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MediaBlockContent } from '../../../../../core/models/lesson-block.model';
import { FileUploadComponent } from '../../../../../shared/components/file-upload/file-upload.component';

@Component({
  selector: 'app-media-block',
  standalone: true,
  imports: [CommonModule, FormsModule, FileUploadComponent],
  template: `
    <div class="space-y-4">
      <div *ngIf="!readOnly; else viewMode">
        <label class="block text-sm font-medium text-slate-700 mb-1 capitalize">{{ content.type || 'Media' }}</label>
        
        <div *ngIf="!content.url; else previewEdit">
          <!-- Upload -->
          <app-file-upload 
            [category]="'lessons'" 
            [multiple]="false"
            [accept]="content.type === 'video' ? 'video/*' : 'image/*'"
            (fileUploaded)="onFileUploaded($event)"></app-file-upload>
            
           <div class="mt-2 text-center text-sm text-slate-500">
             OR 
             <input type="text" [(ngModel)]="content.url" (blur)="onChange()" 
                    class="border rounded px-2 py-1 w-full mt-1" placeholder="Paste URL">
          </div>
        </div>

        <ng-template #previewEdit>
          <div class="relative group">
            <img *ngIf="content.type === 'image'" [src]="content.url" class="max-w-full h-auto rounded-lg border">
            <video *ngIf="content.type === 'video'" [src]="content.url" controls class="max-w-full h-auto rounded-lg border"></video>
            
            <button (click)="clearMedia()" class="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full shadow hover:bg-red-600">
              <span class="material-icons text-sm">close</span>
            </button>
          </div>
          <input type="text" [(ngModel)]="content.caption" (blur)="onChange()"
                 class="w-full mt-2 border-none border-b focus:border-primary-500 text-sm text-center"
                 placeholder="Add a caption...">
        </ng-template>

      </div>
      
      <ng-template #viewMode>
        <figure class="text-center">
          <img *ngIf="content.type === 'image'" [src]="content.url" [alt]="content.caption" class="max-w-full h-auto rounded-lg mx-auto">
          <video *ngIf="content.type === 'video'" [src]="content.url" controls class="max-w-full h-auto rounded-lg mx-auto"></video>
          <figcaption *ngIf="content.caption" class="mt-2 text-sm text-slate-500">{{ content.caption }}</figcaption>
        </figure>
      </ng-template>
    </div>
  `
})
export class MediaBlockComponent {
  @Input() content!: MediaBlockContent;
  @Input() readOnly = false;
  @Output() contentChange = new EventEmitter<MediaBlockContent>();

  onChange() {
    this.contentChange.emit(this.content);
  }

  onFileUploaded(file: any) {
    // Assuming file object has { url, path, ... }
    this.content.url = file.url; // Ensure backend returns full URL or handle keys
    this.content.fileId = file.path;
    this.onChange();
  }

  clearMedia() {
    this.content.url = '';
    this.content.fileId = undefined;
    this.onChange();
  }
}
