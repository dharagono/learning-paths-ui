import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ResourceBlockContent } from '../../../../../core/models/lesson-block.model';
import { FileUploadComponent } from '../../../../../shared/components/file-upload/file-upload.component';

@Component({
    selector: 'app-resource-block',
    standalone: true,
    imports: [CommonModule, FormsModule, FileUploadComponent],
    template: `
    <div class="space-y-4">
      <div *ngIf="!readOnly; else viewMode">
        
        <!-- Upload Section -->
        <div *ngIf="!content.url; else fileInfo">
          <label class="block text-sm font-medium text-slate-700 mb-1">Upload Document</label>
          <app-file-upload 
            [category]="'resources'" 
            [multiple]="false"
            [accept]="'.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx'"
            [acceptLabel]="'PDF, Word, Excel, PowerPoint'"
            (fileUploaded)="onFileUploaded($event)">
          </app-file-upload>
          
          <div class="mt-2 text-center text-sm text-slate-500">
             OR 
             <input type="text" [(ngModel)]="content.url" (blur)="onChange()" 
                    class="border rounded px-2 py-1 w-full mt-1" placeholder="Paste External URL (e.g. Google Drive link)">
          </div>
        </div>

        <!-- File Info & Actions -->
        <ng-template #fileInfo>
          <div class="flex items-center gap-3 p-4 bg-slate-50 border border-slate-200 rounded-lg group relative">
            <div class="bg-white p-2 rounded-full border shadow-sm">
                <span class="material-icons text-primary-600">description</span>
            </div>
            <div class="flex-1 min-w-0">
                <!-- Title Editing -->
                <input type="text" [(ngModel)]="content.title" (blur)="onChange()"
                       class="font-medium text-slate-800 bg-transparent border-none p-0 focus:ring-0 w-full placeholder-slate-400"
                       placeholder="Resource Title (e.g. Course Syllabus)">
                <p class="text-xs text-slate-500 truncate">{{ content.url }}</p>
            </div>
            
            <button (click)="removeFile()" class="p-1 text-slate-400 hover:text-red-500 rounded-full hover:bg-slate-100" title="Remove File">
                <span class="material-icons">close</span>
            </button>
          </div>
        </ng-template>

      </div>
      
      <!-- View Mode (Preview) -->
      <ng-template #viewMode>
        <a [href]="content.url" target="_blank" class="flex items-center gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors no-underline group">
            <div class="bg-white p-2 rounded-full border border-slate-100 group-hover:border-primary-200 shadow-sm">
                <span class="material-icons text-primary-600">attach_file</span>
            </div>
            <div>
                <h4 class="font-medium text-slate-800 m-0">{{ content.title || 'Resource' }}</h4>
                <span class="text-xs text-slate-500">Click to connect/download</span>
            </div>
            <span class="material-icons text-slate-400 ml-auto group-hover:text-primary-500">open_in_new</span>
        </a>
      </ng-template>
    </div>
  `
})
export class ResourceBlockComponent {
    @Input() content!: ResourceBlockContent;
    @Input() readOnly = false;
    @Output() contentChange = new EventEmitter<ResourceBlockContent>();

    onChange() {
        this.contentChange.emit(this.content);
    }

    onFileUploaded(file: any) {
        this.content.url = file.url;
        // Auto-set title if empty
        if (!this.content.title) {
            this.content.title = file.originalName;
        }
        this.content.type = 'file';
        this.onChange();
    }

    removeFile() {
        this.content.url = '';
        // Optional: clear title? Better keep it or user decides.
        this.onChange();
    }
}
