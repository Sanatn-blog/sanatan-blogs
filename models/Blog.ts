import mongoose, { Document, Schema } from 'mongoose';
import { CATEGORIES, LIMITS, readingTime } from '@/lib/articleRules';
import { generateSlug } from '@/lib/slug';

export interface IBlog extends Document {
  _id: string;
  title: string;
  slug: string;
  /** Slugs from earlier titles. Links to them move to the current slug. */
  oldSlugs: string[];
  excerpt: string;
  content: string;
  featuredImage?: string;
  author: mongoose.Types.ObjectId;
  /** Null on a draft that has none yet. */
  category?: string | null;
  tags: string[];
  status: 'draft' | 'published' | 'archived' | 'banned';
  isPublished: boolean;
  publishedAt?: Date;
  views: number;
  likes: mongoose.Types.ObjectId[];
  comments: mongoose.Types.ObjectId[];
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string[];
  };
  readingTime: number;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minLength: [3, 'Title must be at least 3 characters'],
    maxLength: [LIMITS.title, `Title cannot exceed ${LIMITS.title} characters`]
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    // Unicode-aware: Hindi titles produce Devanagari slugs, which this
    // validator used to reject outright.
    match: [
      /^[\p{L}\p{N}\p{M}-]+$/u,
      'Slug can only contain letters, numbers, and hyphens'
    ]
  },
  oldSlugs: {
    type: [String],
    default: []
  },
  // A draft may be unfinished. What publishing asks for is in
  // lib/articleRules.ts, and every route that publishes checks it.
  excerpt: {
    type: String,
    default: '',
    trim: true,
    maxLength: [LIMITS.excerpt, `Excerpt cannot exceed ${LIMITS.excerpt} characters`]
  },
  content: {
    type: String,
    default: ''
  },
  featuredImage: {
    type: String,
    default: null
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  category: {
    type: String,
    default: null,
    trim: true,
    enum: [...CATEGORIES, null]
  },
  tags: {
    type: [String],
    default: [],
    trim: true,
    lowercase: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'banned'],
    default: 'draft'
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: {
    type: Date
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: [Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  comments: {
    type: [Schema.Types.ObjectId],
    ref: 'Comment',
    default: []
  },
  seo: {
    metaTitle: {
      type: String,
      maxLength: [LIMITS.seoTitle, `Meta title cannot exceed ${LIMITS.seoTitle} characters`]
    },
    metaDescription: {
      type: String,
      maxLength: [LIMITS.seoDescription, `Meta description cannot exceed ${LIMITS.seoDescription} characters`]
    },
    metaKeywords: {
      type: [String],
      default: [],
      trim: true,
      lowercase: true
    }
  },
  readingTime: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
BlogSchema.index({ author: 1 });
BlogSchema.index({ status: 1 });
BlogSchema.index({ isPublished: 1 });
BlogSchema.index({ category: 1 });
BlogSchema.index({ tags: 1 });
BlogSchema.index({ publishedAt: -1 });
BlogSchema.index({ views: -1 });
BlogSchema.index({ createdAt: -1 });
BlogSchema.index({ oldSlugs: 1 });

// The public listing always filters on status + isPublished and sorts by
// publishedAt then createdAt. The single-field indexes above can serve the
// filter or the sort but not both, which leaves MongoDB sorting the whole
// matching set in memory on every page load. These cover the filter and the
// sort in one index, with and without the category facet.
BlogSchema.index({ status: 1, isPublished: 1, publishedAt: -1, createdAt: -1 });
BlogSchema.index({
  status: 1,
  isPublished: 1,
  category: 1,
  publishedAt: -1,
  createdAt: -1,
});

// Text search index
BlogSchema.index({
  title: 'text',
  excerpt: 'text',
  content: 'text',
  tags: 'text'
});

// Calculate reading time before saving
BlogSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    this.readingTime = readingTime(this.content);
  }
  
  // Set published date if status changes to published
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
    this.isPublished = true;
  }
  
  next();
});

// Generate slug from title
BlogSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = generateSlug(this.title);
  }
  next();
});

// Model registration with proper error handling
const Blog = mongoose.models.Blog || mongoose.model<IBlog>('Blog', BlogSchema);

export default Blog; 