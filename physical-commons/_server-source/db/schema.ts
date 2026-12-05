import { sqliteTable, text, integer, primaryKey, index } from 'drizzle-orm/sqlite-core';
export const visitors = sqliteTable('visitors', { id: text('id').primaryKey(), firstSeen: integer('first_seen').notNull() });
export const visits = sqliteTable('visits', { id: text('id').primaryKey(), visitorId: text('visitor_id').notNull(), createdAt: integer('created_at').notNull(), country: text('country') }, t => [index('visits_date_idx').on(t.createdAt), index('visits_visitor_idx').on(t.visitorId)]);
export const likes = sqliteTable('likes', { visitorId: text('visitor_id').notNull(), target: text('target').notNull(), createdAt: integer('created_at').notNull() }, t => [primaryKey({ columns: [t.visitorId, t.target] })]);
export const downloads = sqliteTable('downloads', { day: text('day').notNull(), material: text('material').notNull(), count: integer('count').notNull().default(0) }, t => [primaryKey({ columns: [t.day, t.material] })]);
export const submissions = sqliteTable('submissions', {
 id:text('id').primaryKey(), authorId:text('author_id').notNull(), authorName:text('author_name').notNull(),
 title:text('title').notNull(), description:text('description').notNull(), project:text('project').notNull(), kind:text('kind').notNull(),
 license:text('license').notNull(), sourceUrl:text('source_url').notNull(), keywords:text('keywords').notNull(),
 status:text('status').notNull(), report:text('report').notNull(), reviewerNote:text('reviewer_note').notNull().default(''),
 revisionOf:text('revision_of'), createdAt:integer('created_at').notNull(), publishedAt:integer('published_at'),
},t=>[index('submissions_author_idx').on(t.authorId),index('submissions_status_idx').on(t.status)]);
export const submissionFiles = sqliteTable('submission_files', {
 id:text('id').primaryKey(), submissionId:text('submission_id').notNull(), objectKey:text('object_key').notNull(),
 name:text('name').notNull(), size:integer('size').notNull(), sha256:text('sha256').notNull(),
 description:text('description').notNull(), expectedFields:text('expected_fields').notNull(), report:text('report').notNull(),
},t=>[index('files_submission_idx').on(t.submissionId)]);
export const reviewEvents = sqliteTable('review_events', {
 id:text('id').primaryKey(), submissionId:text('submission_id').notNull(), actorId:text('actor_id').notNull(),
 action:text('action').notNull(), note:text('note').notNull(), checklist:text('checklist').notNull(), createdAt:integer('created_at').notNull(),
},t=>[index('review_events_submission_idx').on(t.submissionId)]);
