export type BlockType = 'title' | 'text' | 'image' | 'video' | 'resource' | 'divider';

export interface LessonBlock {
    id: string; // UUID or temporary ID
    type: BlockType;
    content: any;
    order: number;
}

export interface TitleBlockContent {
    text: string;
    level: 'h1' | 'h2' | 'h3';
}

export interface TextBlockContent {
    html: string;
}

export interface MediaBlockContent {
    fileId?: string;
    url: string;
    caption?: string;
    type: 'image' | 'video';
}

export interface ResourceBlockContent {
    title: string;
    url: string; // File URL or External Link
    type: 'file' | 'link';
    fileSize?: string;
}
