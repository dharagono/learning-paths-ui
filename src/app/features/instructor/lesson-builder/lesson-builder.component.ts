import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { InstructorService, Lesson } from '../../../core/services/instructor.service';
import { LessonBlock, BlockType } from '../../../core/models/lesson-block.model';
import { TitleBlockComponent } from './components/title-block/title-block.component';
import { TextBlockComponent } from './components/text-block/text-block.component';
import { MediaBlockComponent } from './components/media-block/media-block.component';
import { ResourceBlockComponent } from './components/resource-block/resource-block.component';
// Other block imports will go here

@Component({
    selector: 'app-lesson-builder',
    standalone: true,
    imports: [
        CommonModule,
        DragDropModule,
        FormsModule,
        TitleBlockComponent,
        TextBlockComponent,
        MediaBlockComponent,
        ResourceBlockComponent
    ],
    templateUrl: './lesson-builder.component.html',
    styleUrls: ['./lesson-builder.component.scss']
})
export class LessonBuilderComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private instructorService = inject(InstructorService);

    lessonId = signal<string>('');
    lessonTitle = signal<string>('');
    blocks = signal<LessonBlock[]>([]);
    isSaving = signal<boolean>(false);
    previewMode = signal<boolean>(false);

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.lessonId.set(params['lessonId']);
            this.loadLesson();
        });
    }

    loadLesson() {
        const id = this.lessonId();
        if (!id) return;

        this.instructorService.getLesson(id).subscribe({
            next: (lesson) => {
                this.lessonTitle.set(lesson.title);
                // Prioritize dynamic blocks, fallback to legacy content if needed (not implemented here)
                const parsed = this.instructorService.parseBlocks(lesson.contentBlocks);
                this.blocks.set(parsed);
            },
            error: (err) => console.error('Failed to load lesson', err)
        });
    }

    save() {
        // Force blur on active element to trigger pending changes
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }

        this.isSaving.set(true);

        // Small delay to allow change detection cycles to propagate
        setTimeout(() => {
            const id = this.lessonId();
            const blocksJson = this.instructorService.serializeBlocks(this.blocks());
            const htmlContent = this.generateHtmlFromBlocks(this.blocks());

            this.instructorService.updateLesson(id, {
                title: this.lessonTitle(),
                contentBlocks: blocksJson,
                content: htmlContent
            }).subscribe({
                next: () => {
                    this.isSaving.set(false);
                    // TODO: Replace with real toast service
                    alert('Lesson saved successfully!');
                },
                error: (err) => {
                    console.error('Save failed', err);
                    this.isSaving.set(false);
                    alert('Failed to save lesson. Please try again.');
                }
            });
        }, 100);
    }

    private generateHtmlFromBlocks(blocks: LessonBlock[]): string {
        return blocks.map(block => {
            switch (block.type) {
                case 'title':
                    const level = block.content.level || 'h2';
                    return `<${level}>${block.content.text}</${level}>`;
                case 'text':
                    return block.content.html || '';
                case 'image':
                    return `<figure><img src="${block.content.url}" alt="${block.content.caption || ''}" class="rounded-lg shadow-md max-w-full"><figcaption class="text-center text-sm text-slate-500 mt-2">${block.content.caption || ''}</figcaption></figure>`;
                case 'video':
                    // Simple embed, assumes public URL or specialized player handled by innerHTML safety?
                    // Ideally use a proper player, but for now simple video tag if it's a file, or iframe if it's youtube?
                    // Let's assume MP4 or similar for now given file uploads
                    return `<div class="aspect-video bg-black rounded-lg overflow-hidden"><video src="${block.content.url}" controls class="w-full h-full"></video></div>`;
                case 'resource':
                    return `
                        <a href="${block.content.url}" target="_blank" class="flex items-center gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors my-4 no-underline group">
                            <div class="bg-white p-2 rounded-full border border-slate-100 group-hover:border-primary-200 shadow-sm">
                                <span class="material-icons text-primary-600">attach_file</span>
                            </div>
                            <div>
                                <h4 class="font-medium text-slate-800 m-0">${block.content.title || 'Resource'}</h4>
                                <span class="text-xs text-slate-500">Click to open</span>
                            </div>
                            <span class="material-icons text-slate-400 ml-auto group-hover:text-primary-500">open_in_new</span>
                        </a>`;
                case 'divider':
                    return '<hr class="my-8 border-slate-200">';
                default:
                    return '';
            }
        }).join('\n');
    }

    // dnd
    drop(event: CdkDragDrop<LessonBlock[]>) {
        const currentBlocks = [...this.blocks()];
        moveItemInArray(currentBlocks, event.previousIndex, event.currentIndex);
        this.blocks.set(currentBlocks);
    }

    addBlock(type: BlockType) {
        const newBlock: LessonBlock = {
            id: crypto.randomUUID(),
            type,
            content: this.getInitialContent(type),
            order: this.blocks().length
        };
        this.blocks.update(b => [...b, newBlock]);
    }

    removeBlock(index: number) {
        this.blocks.update(b => b.filter((_, i) => i !== index));
    }

    updateBlockContent(index: number, content: any) {
        this.blocks.update(blocks => {
            const newBlocks = [...blocks];
            newBlocks[index] = { ...newBlocks[index], content };
            return newBlocks;
        });
    }

    private getInitialContent(type: BlockType): any {
        switch (type) {
            case 'title': return { text: 'New Section', level: 'h2' };
            case 'text': return { html: '<p>Start typing...</p>' };
            case 'image': return { url: '', caption: '' };
            case 'video': return { url: '' };
            case 'resource': return { title: 'Resource', url: '', type: 'link' };
            case 'divider': return {};
            default: return {};
        }
    }

    goBack() {
        // Navigate back to course outline?
        // We don't have courseId easily here unless we pass it or fetch lookup.
        // For now simple back location
        window.history.back();
    }
}
