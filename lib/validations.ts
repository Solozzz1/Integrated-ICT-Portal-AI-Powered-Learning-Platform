import { z } from "zod"

/**
 * Comprehensive validation schemas for the Zimbabwe ICT Portal
 * These schemas are used for both client-side and server-side validation
 */

// ==================== Authentication Schemas ====================

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address")
    .max(255, "Email is too long"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
})

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes"),
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address")
    .max(255, "Email is too long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string(),
  role: z.enum(["STUDENT", "EDUCATOR"], {
    errorMap: () => ({ message: "Please select a valid role" })
  }),
  department: z.string().max(100, "Department name is too long").optional(),
  phone: z
    .string()
    .regex(/^(\+263|0)[0-9]{9}$/, "Invalid Zimbabwe phone number (e.g., +263771234567 or 0771234567)")
    .optional()
    .or(z.literal("")),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

export const passwordResetSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address"),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

// ==================== Resource Schemas ====================

export const createResourceSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title is too long"),
  description: z
    .string()
    .max(2000, "Description is too long")
    .optional(),
  category: z
    .string()
    .min(2, "Category is required")
    .max(50, "Category name is too long"),
  fileUrl: z
    .string()
    .url("Invalid file URL")
    .min(3, "File URL is required"),
  fileType: z
    .string()
    .min(2, "File type is required")
    .max(50, "File type is too long"),
  tags: z
    .array(z.string().max(30, "Tag is too long"))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  status: z
    .enum(["draft", "published", "review"])
    .optional()
    .default("draft"),
  difficulty: z
    .enum(["beginner", "intermediate", "advanced"])
    .optional(),
  duration: z
    .string()
    .max(50, "Duration is too long")
    .optional(),
  prerequisites: z
    .array(z.string().max(200))
    .max(20, "Too many prerequisites")
    .optional(),
  learningOutcomes: z
    .array(z.string().max(500))
    .max(20, "Too many learning outcomes")
    .optional(),
})

export const updateResourceSchema = createResourceSchema.partial().extend({
  id: z.string().cuid("Invalid resource ID"),
})

// ==================== News Schemas ====================

export const createNewsSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title is too long"),
  content: z
    .string()
    .min(50, "Content must be at least 50 characters")
    .max(50000, "Content is too long"),
  excerpt: z
    .string()
    .max(500, "Excerpt is too long")
    .optional(),
  category: z
    .string()
    .min(2, "Category is required")
    .max(50, "Category name is too long"),
  tags: z
    .array(z.string().max(30))
    .max(15, "Maximum 15 tags allowed")
    .optional(),
  imageUrl: z
    .string()
    .url("Invalid image URL")
    .optional()
    .or(z.literal("")),
  isPublished: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
  seoTitle: z
    .string()
    .max(60, "SEO title should be under 60 characters")
    .optional(),
  seoDescription: z
    .string()
    .max(160, "SEO description should be under 160 characters")
    .optional(),
})

export const updateNewsSchema = createNewsSchema.partial().extend({
  id: z.string().cuid("Invalid news ID"),
})

// ==================== Forum Schemas ====================

export const createForumPostSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(300, "Title is too long"),
  content: z
    .string()
    .min(10, "Content must be at least 10 characters")
    .max(10000, "Content is too long (max 10,000 characters)"),
  category: z
    .string()
    .min(2, "Category is required")
    .max(50, "Category name is too long")
    .optional()
    .default("discussions"),
  tags: z
    .array(z.string().max(30))
    .max(10, "Maximum 10 tags allowed")
    .optional()
    .default([]),
})

export const createForumReplySchema = z.object({
  postId: z.string().cuid("Invalid post ID"),
  content: z
    .string()
    .min(1, "Reply cannot be empty")
    .max(5000, "Reply is too long (max 5,000 characters)"),
  parentId: z
    .string()
    .cuid("Invalid parent reply ID")
    .optional(),
})

export const updateForumPostSchema = z.object({
  id: z.string().cuid("Invalid post ID"),
  title: z.string().min(5).max(300).optional(),
  content: z.string().min(10).max(10000).optional(),
  isPinned: z.boolean().optional(),
  isLocked: z.boolean().optional(),
})

// ==================== Zoom Meeting Schemas ====================

export const createZoomMeetingSchema = z.object({
  topic: z
    .string()
    .min(3, "Topic must be at least 3 characters")
    .max(200, "Topic is too long"),
  description: z
    .string()
    .max(2000, "Description is too long")
    .optional(),
  startTime: z
    .string()
    .datetime("Invalid date/time format")
    .refine((date) => new Date(date) > new Date(), {
      message: "Start time must be in the future",
    }),
  duration: z
    .number()
    .int("Duration must be a whole number")
    .min(15, "Meeting must be at least 15 minutes")
    .max(480, "Meeting cannot exceed 8 hours")
    .optional()
    .default(60),
  category: z
    .string()
    .max(50, "Category name is too long")
    .optional()
    .default("general"),
  tags: z
    .array(z.string().max(30))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  maxParticipants: z
    .number()
    .int()
    .min(2, "Must allow at least 2 participants")
    .max(1000, "Maximum 1000 participants")
    .optional()
    .default(100),
})

// ==================== Chat Schemas ====================

export const chatMessageSchema = z.object({
  message: z
    .string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long (max 2,000 characters)"),
  conversationId: z
    .string()
    .cuid("Invalid conversation ID")
    .optional(),
})

// ==================== Profile Schemas ====================

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .optional(),
  bio: z
    .string()
    .max(500, "Bio is too long (max 500 characters)")
    .optional(),
  interests: z
    .array(z.string().max(50))
    .max(15, "Maximum 15 interests allowed")
    .optional(),
  skillLevel: z
    .enum(["beginner", "intermediate", "advanced"])
    .optional(),
  learningGoals: z
    .array(z.string().max(200))
    .max(10, "Maximum 10 learning goals")
    .optional(),
  preferredTopics: z
    .array(z.string().max(50))
    .max(15, "Maximum 15 topics")
    .optional(),
  timezone: z
    .string()
    .max(50, "Timezone is too long")
    .optional(),
  linkedInUrl: z
    .string()
    .url("Invalid LinkedIn URL")
    .optional()
    .or(z.literal("")),
  githubUrl: z
    .string()
    .url("Invalid GitHub URL")
    .optional()
    .or(z.literal("")),
  portfolioUrl: z
    .string()
    .url("Invalid portfolio URL")
    .optional()
    .or(z.literal("")),
})

// ==================== Innovation Project Schemas ====================

export const createInnovationProjectSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title is too long"),
  description: z
    .string()
    .min(50, "Description must be at least 50 characters")
    .max(5000, "Description is too long"),
  category: z
    .enum(["mobile-app", "web-app", "iot", "ai", "blockchain", "other"], {
      errorMap: () => ({ message: "Please select a valid category" }),
    }),
  tags: z
    .array(z.string().max(30))
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  imageUrl: z
    .string()
    .url("Invalid image URL")
    .optional()
    .or(z.literal("")),
  githubUrl: z
    .string()
    .url("Invalid GitHub URL")
    .optional()
    .or(z.literal("")),
  demoUrl: z
    .string()
    .url("Invalid demo URL")
    .optional()
    .or(z.literal("")),
  timeline: z
    .string()
    .max(50, "Timeline is too long")
    .optional(),
  requirements: z
    .string()
    .max(2000, "Requirements are too long")
    .optional(),
  deliverables: z
    .string()
    .max(2000, "Deliverables are too long")
    .optional(),
})

// ==================== Study Group Schemas ====================

export const createStudyGroupSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name is too long"),
  description: z
    .string()
    .max(1000, "Description is too long")
    .optional(),
  topic: z
    .string()
    .min(2, "Topic is required")
    .max(100, "Topic is too long"),
  maxMembers: z
    .number()
    .int()
    .min(2, "Must allow at least 2 members")
    .max(50, "Maximum 50 members allowed")
    .optional()
    .default(10),
  isPrivate: z
    .boolean()
    .optional()
    .default(false),
})

// ==================== Search & Filter Schemas ====================

export const searchQuerySchema = z.object({
  q: z.string().max(200, "Search query is too long").optional(),
  category: z.string().max(50).optional(),
  tags: z.array(z.string().max(30)).max(5).optional(),
  limit: z.number().int().min(1).max(100).optional().default(12),
  offset: z.number().int().min(0).optional().default(0),
  page: z.number().int().min(1).optional().default(1),
  sort: z.enum(["newest", "oldest", "popular", "downloads"]).optional(),
})

// ==================== Common Schemas ====================

export const idSchema = z.object({
  id: z.string().cuid("Invalid ID format"),
})

export const paginationSchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(12),
})

// ==================== Type Exports ====================

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type PasswordResetInput = z.infer<typeof passwordResetSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export type CreateResourceInput = z.infer<typeof createResourceSchema>
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>

export type CreateNewsInput = z.infer<typeof createNewsSchema>
export type UpdateNewsInput = z.infer<typeof updateNewsSchema>

export type CreateForumPostInput = z.infer<typeof createForumPostSchema>
export type CreateForumReplyInput = z.infer<typeof createForumReplySchema>
export type UpdateForumPostInput = z.infer<typeof updateForumPostSchema>

export type CreateZoomMeetingInput = z.infer<typeof createZoomMeetingSchema>
export type ChatMessageInput = z.infer<typeof chatMessageSchema>

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type CreateInnovationProjectInput = z.infer<typeof createInnovationProjectSchema>
export type CreateStudyGroupInput = z.infer<typeof createStudyGroupSchema>

export type SearchQuery = z.infer<typeof searchQuerySchema>
export type PaginationInput = z.infer<typeof paginationSchema>
