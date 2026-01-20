import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpEventType, HttpProgressEvent } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface UploadedFile {
    path: string;
    url: string;
    originalName: string;
    contentType: string;
    size: number;
}

@Component({
    selector: 'app-file-upload',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="file-upload-container">
      <!-- Drop Zone -->
      <div 
        class="drop-zone" 
        [class.dragover]="isDragOver()"
        [class.uploading]="isUploading()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave()"
        (drop)="onDrop($event)"
        (click)="fileInput.click()">
        
        @if (isUploading()) {
          <div class="upload-progress">
            <div class="spinner"></div>
            <span>Uploading... {{ progress() }}%</span>
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="progress()"></div>
            </div>
          </div>
        } @else {
          <div class="drop-content">
            <svg class="upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
            </svg>
            <p class="main-text">{{ label }}</p>
            <p class="sub-text">Drag and drop or <span class="link">browse</span></p>
            <p class="file-types">{{ acceptLabel }}</p>
          </div>
        }
      </div>

      <input 
        #fileInput 
        type="file" 
        [accept]="accept" 
        [multiple]="multiple"
        (change)="onFileSelect($event)"
        style="display: none">

      <!-- Error Message -->
      @if (error()) {
        <div class="error-message">
          <svg class="error-icon" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
          </svg>
          {{ error() }}
        </div>
      }

      <!-- Uploaded Files -->
      @if (uploadedFiles().length > 0) {
        <div class="uploaded-files">
          @for (file of uploadedFiles(); track file.path) {
            <div class="file-item">
              <div class="file-info">
                <svg class="file-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                <div class="file-details">
                  <span class="file-name">{{ file.originalName }}</span>
                  <span class="file-size">{{ formatFileSize(file.size) }}</span>
                </div>
              </div>
              <button class="remove-btn" (click)="removeFile(file)">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                </svg>
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
    styles: [`
    .file-upload-container {
      width: 100%;
    }

    .drop-zone {
      border: 2px dashed #cbd5e1;
      border-radius: 12px;
      padding: 2rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
      background: #f8fafc;
    }

    .drop-zone:hover, .drop-zone.dragover {
      border-color: #6366f1;
      background: #eef2ff;
    }

    .drop-zone.uploading {
      cursor: default;
      border-color: #6366f1;
    }

    .upload-icon {
      width: 48px;
      height: 48px;
      color: #94a3b8;
      margin-bottom: 1rem;
    }

    .main-text {
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.5rem;
    }

    .sub-text {
      color: #64748b;
      font-size: 0.875rem;
    }

    .link {
      color: #6366f1;
      font-weight: 500;
    }

    .file-types {
      color: #94a3b8;
      font-size: 0.75rem;
      margin-top: 0.5rem;
    }

    .upload-progress {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid #e2e8f0;
      border-top-color: #6366f1;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .progress-bar {
      width: 200px;
      height: 8px;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #6366f1, #8b5cf6);
      transition: width 0.3s ease;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem;
      margin-top: 0.75rem;
      background: #fef2f2;
      border-radius: 8px;
      color: #dc2626;
      font-size: 0.875rem;
    }

    .error-icon {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    .uploaded-files {
      margin-top: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .file-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
    }

    .file-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .file-icon {
      width: 24px;
      height: 24px;
      color: #6366f1;
    }

    .file-details {
      display: flex;
      flex-direction: column;
    }

    .file-name {
      font-weight: 500;
      color: #1e293b;
      font-size: 0.875rem;
    }

    .file-size {
      color: #94a3b8;
      font-size: 0.75rem;
    }

    .remove-btn {
      padding: 0.25rem;
      color: #94a3b8;
      background: none;
      border: none;
      cursor: pointer;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .remove-btn:hover {
      color: #dc2626;
      background: #fef2f2;
    }

    .remove-btn svg {
      width: 18px;
      height: 18px;
    }
  `]
})
export class FileUploadComponent {
    @Input() label = 'Upload files';
    @Input() accept = 'image/*,video/*,.pdf,.doc,.docx';
    @Input() acceptLabel = 'Images, videos, PDFs, documents';
    @Input() multiple = false;
    @Input() category = 'resources';
    @Input() maxSizeMB = 50;

    @Output() fileUploaded = new EventEmitter<UploadedFile>();
    @Output() fileRemoved = new EventEmitter<UploadedFile>();

    isDragOver = signal(false);
    isUploading = signal(false);
    progress = signal(0);
    error = signal<string | null>(null);
    uploadedFiles = signal<UploadedFile[]>([]);

    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    onDragOver(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver.set(true);
    }

    onDragLeave(): void {
        this.isDragOver.set(false);
    }

    onDrop(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.isDragOver.set(false);

        if (event.dataTransfer?.files) {
            this.handleFiles(Array.from(event.dataTransfer.files));
        }
    }

    onFileSelect(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files) {
            this.handleFiles(Array.from(input.files));
            input.value = ''; // Reset for same file selection
        }
    }

    private handleFiles(files: File[]): void {
        this.error.set(null);

        // Validate file size
        for (const file of files) {
            if (file.size > this.maxSizeMB * 1024 * 1024) {
                this.error.set(`File "${file.name}" exceeds maximum size of ${this.maxSizeMB}MB`);
                return;
            }
        }

        if (this.multiple) {
            this.uploadMultiple(files);
        } else {
            this.uploadSingle(files[0]);
        }
    }

    private uploadSingle(file: File): void {
        const formData = new FormData();
        formData.append('file', file);

        this.isUploading.set(true);
        this.progress.set(0);

        this.http.post<UploadedFile>(
            `${this.apiUrl}/api/files/upload?category=${this.category}`,
            formData,
            { reportProgress: true, observe: 'events' }
        ).subscribe({
            next: (event) => {
                if (event.type === HttpEventType.UploadProgress) {
                    const progress = event as HttpProgressEvent;
                    if (progress.total) {
                        this.progress.set(Math.round(100 * progress.loaded / progress.total));
                    }
                } else if (event.type === HttpEventType.Response) {
                    const result = event.body as UploadedFile;
                    this.uploadedFiles.update(files => [...files, result]);
                    this.fileUploaded.emit(result);
                    this.isUploading.set(false);
                }
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Upload failed');
                this.isUploading.set(false);
            }
        });
    }

    private uploadMultiple(files: File[]): void {
        const formData = new FormData();
        files.forEach(file => formData.append('files', file));

        this.isUploading.set(true);
        this.progress.set(0);

        this.http.post<{ files: UploadedFile[], errors: string[] }>(
            `${this.apiUrl}/api/files/upload-multiple?category=${this.category}`,
            formData,
            { reportProgress: true, observe: 'events' }
        ).subscribe({
            next: (event) => {
                if (event.type === HttpEventType.UploadProgress) {
                    const progress = event as HttpProgressEvent;
                    if (progress.total) {
                        this.progress.set(Math.round(100 * progress.loaded / progress.total));
                    }
                } else if (event.type === HttpEventType.Response) {
                    const result = event.body!;
                    result.files.forEach(file => {
                        this.uploadedFiles.update(files => [...files, file]);
                        this.fileUploaded.emit(file);
                    });
                    if (result.errors?.length > 0) {
                        this.error.set(result.errors.join(', '));
                    }
                    this.isUploading.set(false);
                }
            },
            error: (err) => {
                this.error.set(err.error?.message || 'Upload failed');
                this.isUploading.set(false);
            }
        });
    }

    removeFile(file: UploadedFile): void {
        this.http.delete(`${this.apiUrl}/api/files?path=${encodeURIComponent(file.path)}`).subscribe({
            next: () => {
                this.uploadedFiles.update(files => files.filter(f => f.path !== file.path));
                this.fileRemoved.emit(file);
            },
            error: () => {
                // Still remove from list even if delete fails
                this.uploadedFiles.update(files => files.filter(f => f.path !== file.path));
                this.fileRemoved.emit(file);
            }
        });
    }

    formatFileSize(bytes: number): string {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1024 / 1024).toFixed(1) + ' MB';
    }
}
