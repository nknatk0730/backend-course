CREATE INDEX "movies_created_by_idx" ON "movies" USING btree ("created_by");--> statement-breakpoint
CREATE INDEX "watchlist_items_movie_id_idx" ON "watchlist_items" USING btree ("movie_id");--> statement-breakpoint
ALTER TABLE "watchlist_items" ADD CONSTRAINT "watchlist_items_user_id_movie_id_unique" UNIQUE("user_id","movie_id");