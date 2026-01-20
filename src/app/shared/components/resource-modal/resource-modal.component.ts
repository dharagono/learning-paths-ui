import { Component, EventEmitter, Input, Output, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

export type ResourceType = 'image' | 'video' | 'pdf' | 'other';

export interface Resource {
    url: string;
    name: string;
    type?: ResourceType;
}

@Component({
    selector: 'app-resource-modal',
    standalone: true,
    imports: [CommonModule],
    template: `
    @if (isOpen()) {
      <div class="modal-overlay" (click)="close()">
        <div class="modal-container" (click)="$event.stopPropagation()">
          <!-- Header -->
          <div class="modal-header">
            <h3 class="modal-title">{{ resource()?.name }}</h3>
            <div class="header-actions">
              <a [href]="resource()?.url" download class="download-btn" title="Download">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
              </a>
              <button class="close-btn" (click)="close()">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Content -->
          <div class="modal-content">
            @switch (resourceType()) {
              @case ('image') {
                <div class="image-viewer" [class.zoomed]="isZoomed()">
                  <img 
                    [src]="resource()?.url" 
                    [alt]="resource()?.name"
                    (click)="toggleZoom()"
                    [style.transform]="imageTransform()">
                </div>
                <div class="image-controls">
                  <button (click)="zoomOut()" [disabled]="zoomLevel() <= 0.5">−</button>
                  <span>{{ (zoomLevel() * 100).toFixed(0) }}%</span>
                  <button (click)="zoomIn()" [disabled]="zoomLevel() >= 3">+</button>
                  <button (click)="resetZoom()">Reset</button>
                </div>
              }
              @case ('video') {
                <div class="video-viewer">
                  <video 
                    [src]="resource()?.url" 
                    controls 
                    autoplay
                    class="video-player">
                    Your browser does not support video playback.
                  </video>
                </div>
              }
              @case ('pdf') {
                <div class="pdf-viewer">
                  <iframe 
                    [src]="safeUrl()" 
                    class="pdf-frame"
                    frameborder="0">
                  </iframe>
                </div>
              }
              @default {
                <div class="download-prompt">
                  <svg class="file-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                  <p>Preview not available for this file type</p>
                  <a [href]="resource()?.url" download class="download-link">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                    </svg>
                    Download File
                  </a>
                </div>
              }
            }
          </div>
        </div>
      </div>
    }
  `,
    styles: [`
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 1rem;
    }

    .modal-container {
      background: white;
      border-radius: 12px;
      max-width: 90vw;
      max-height: 90vh;
      width: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
    }

    .modal-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #1e293b;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .header-actions {
      display: flex;
      gap: 0.5rem;
    }

    .download-btn, .close-btn {
      padding: 0.5rem;
      background: none;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      color: #64748b;
      transition: all 0.2s;
    }

    .download-btn:hover, .close-btn:hover {
      background: #e2e8f0;
      color: #1e293b;
    }

    .download-btn svg, .close-btn svg {
      width: 20px;
      height: 20px;
    }

    .modal-content {
      flex: 1;
      overflow: auto;
      display: flex;
      flex-direction: column;
      min-height: 300px;
    }

    /* Image Viewer */
    .image-viewer {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: auto;
      background: #0f172a;
      cursor: zoom-in;
    }

    .image-viewer.zoomed {
      cursor: zoom-out;
    }

    .image-viewer img {
      max-width: 100%;
      max-height: 70vh;
      object-fit: contain;
      transition: transform 0.3s ease;
    }

    .image-controls {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 0.75rem;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
    }

    .image-controls button {
      padding: 0.5rem 1rem;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
    }

    .image-controls button:hover:not(:disabled) {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }

    .image-controls button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .image-controls span {
      font-weight: 500;
      min-width: 60px;
      text-align: center;
    }

    /* Video Viewer */
    .video-viewer {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
    }

    .video-player {
      max-width: 100%;
      max-height: 70vh;
    }

    /* PDF Viewer */
    .pdf-viewer {
      flex: 1;
      min-height: 500px;
    }

    .pdf-frame {
      width: 100%;
      height: 100%;
      min-height: 500px;
    }

    /* Download Prompt */
    .download-prompt {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      text-align: center;
    }

    .download-prompt .file-icon {
      width: 64px;
      height: 64px;
      color: #94a3b8;
      margin-bottom: 1rem;
    }

    .download-prompt p {
      color: #64748b;
      margin-bottom: 1.5rem;
    }

    .download-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      background: #6366f1;
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      transition: background 0.2s;
    }

    .download-link:hover {
      background: #4f46e5;
    }

    .download-link svg {
      width: 20px;
      height: 20px;
    }
  `]
})
export class ResourceModalComponent implements OnInit {
    @Input() set open(value: boolean) { this.isOpen.set(value); }
    @Input() set resourceData(value: Resource | null) { this.resource.set(value); }

    @Output() closed = new EventEmitter<void>();

    isOpen = signal(false);
    resource = signal<Resource | null>(null);
    zoomLevel = signal(1);
    isZoomed = signal(false);

    private _safeUrl: SafeResourceUrl | null = null;

    constructor(private sanitizer: DomSanitizer) { }

    ngOnInit(): void { }

    resourceType = computed<ResourceType>(() => {
        const res = this.resource();
        if (!res) return 'other';

        if (res.type) return res.type;

        const url = res.url.toLowerCase();
        const ext = url.split('.').pop() || '';

        if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
        if (['mp4', 'webm', 'mov', 'avi'].includes(ext)) return 'video';
        if (ext === 'pdf') return 'pdf';

        return 'other';
    });

    imageTransform = computed(() => {
        return `scale(${this.zoomLevel()})`;
    });

    safeUrl(): SafeResourceUrl {
        const url = this.resource()?.url || '';
        if (!this._safeUrl || this._safeUrl.toString() !== url) {
            this._safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        }
        return this._safeUrl!;
    }

    close(): void {
        this.isOpen.set(false);
        this.resetZoom();
        this.closed.emit();
    }

    toggleZoom(): void {
        if (this.isZoomed()) {
            this.resetZoom();
        } else {
            this.zoomLevel.set(2);
            this.isZoomed.set(true);
        }
    }

    zoomIn(): void {
        this.zoomLevel.update(z => Math.min(z + 0.5, 3));
        this.isZoomed.set(this.zoomLevel() > 1);
    }

    zoomOut(): void {
        this.zoomLevel.update(z => Math.max(z - 0.5, 0.5));
        this.isZoomed.set(this.zoomLevel() > 1);
    }

    resetZoom(): void {
        this.zoomLevel.set(1);
        this.isZoomed.set(false);
    }
}
