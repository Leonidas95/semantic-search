import { ColumnType } from 'kysely';
import { z } from 'zod';

export interface ArticleTable {
	id: ColumnType<string>;
	title: ColumnType<string>;
	content: ColumnType<string>;
	url: ColumnType<string>;
	source: ColumnType<string>;
	published_at: ColumnType<string>;
	created_at: ColumnType<string>;
	updated_at: ColumnType<string>;
	deleted_at: ColumnType<string | null>;
}

export const articleSchema = z.object({
	id: z.string(),
	title: z.string(),
	content: z.string(),
	url: z.string(),
	source: z.string(),
	published_at: z.string(),
	created_at: z.string(),
	updated_at: z.string(),
	deleted_at: z.string().nullable(),
});

export type ArticleModel = z.infer<typeof articleSchema>;
