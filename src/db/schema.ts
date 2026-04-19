import { relations } from "drizzle-orm";
import { pgTable, pgEnum, varchar, uuid, timestamp, integer, text, index, unique } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 255 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const moviesTable = pgTable("movies", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar({ length: 255 }).notNull(),
  overview: varchar({ length: 255 }),
  releaseYear: integer("release_year").notNull(),
  genres: text("genres").array().notNull(),
  runtime: integer(),
  posterUrl: varchar("poster_url", { length: 255 }),
  createdBy: uuid("created_by").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("movies_created_by_idx").on(table.createdBy),
]);

export const watchStatusEnum = pgEnum("watch_status", [
  "PLANNED",
  "WATCHING",
  "COMPLETED",
  "DROPPED",
]);

export type WatchStatus = (typeof watchStatusEnum.enumValues)[number];

export const watchlistItemsTable = pgTable("watchlist_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  movieId: uuid("movie_id").notNull().references(() => moviesTable.id, { onDelete: "cascade" }),
  status: watchStatusEnum("status").default("PLANNED").notNull(),
  rating: integer("rating"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("watchlist_items_user_id_movie_id_unique").on(table.userId, table.movieId),
  index("watchlist_items_movie_id_idx").on(table.movieId),
]);

export const usersRelations = relations(usersTable, ({ many }) => ({
  movies: many(moviesTable),
  watchlistItems: many(watchlistItemsTable),
}));

export const moviesRelations = relations(moviesTable, ({ one, many }) => ({
  createdByUser: one(usersTable, {
    fields: [moviesTable.createdBy],
    references: [usersTable.id],
  }),
  watchlistItems: many(watchlistItemsTable),
}));

export const watchlistItemsRelations = relations(watchlistItemsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [watchlistItemsTable.userId],
    references: [usersTable.id],
  }),
  movie: one(moviesTable, {
    fields: [watchlistItemsTable.movieId],
    references: [moviesTable.id],
  }),
}));
