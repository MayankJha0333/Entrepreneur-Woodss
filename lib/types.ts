export interface PostDoc {
  _id: string;
  uid?: string;
  creator: string;
  title: string;
  content?: string;
  contentSnippet: string;
  thumbnail: string;
  views: number;
  categories: string[];
  isoDate?: string;
  src: string;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryCount {
  name: string;
  count: number;
  views?: number;
}

export interface SubscriberDoc {
  _id: string;
  email: string;
  createdAt: string;
}

export interface AdminStats {
  totalPosts: number;
  subscribers: number;
  totalViews: number;
  byCategory: CategoryCount[];
  bySource: { name: string; count: number }[];
  topPosts: PostDoc[];
  recentPosts: PostDoc[];
}

export interface FeedDef {
  url: string;
  src: string;
  region?: "India" | "Global";
  desc?: string;
  preselected?: boolean;
}

export interface ImportFeedResult {
  feed: string;
  src?: string;
  found?: number;
  added?: number;
  error?: string;
}

export interface ImportResult {
  imported: number;
  message: string;
  results: ImportFeedResult[];
}
