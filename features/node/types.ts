export type MockTopicContent =
    | { type: 'paragraph'; text: string }
    | { type: 'heading2'; text: string }
    | { type: 'heading3'; text: string }
    | { type: 'blockquote'; text: string };

export interface MockReply {
    id: string;
    floor: number;
    author: string;
    avatarColor: string;
    timeAgo: string;
    isOp: boolean;
    isPro: boolean;
    likes: number;
    liked: boolean;
    content: string;
    via?: string;
    replyTo?: string;
}

export interface MockTopicDetail {
    id: string;
    title: string;
    author: string;
    avatarColor: string;
    timeAgo: string;
    views: number;
    likes: number;
    content: MockTopicContent[];
    tags: string[];
    replyCount: number;
    replyTime: string;
    nodeId: number;
    nodeName: string;
    parentNodeId: number;
    parentNodeName: string;
}
