import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Schema for the website2026 redesign: home hero, new page blocks, Content block styles, header
// button flag, footer contact fields, team faculty tier and extra departments. Additive only.
// Dated before 20261203_180000_chapter_pages on purpose: that content migration writes pages
// through the Local API, which needs the current schema on an empty database. Databases that
// already ran chapter_pages run this one next; Payload runs any migration it has not recorded.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_content_appearance" AS ENUM('default', 'intro', 'cards');
  CREATE TYPE "public"."enum_pages_blocks_thesis_segments_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_pages_blocks_event_strip_show" AS ENUM('recent', 'upcoming');
  CREATE TYPE "public"."enum_pages_blocks_sponsors_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_content_appearance" AS ENUM('default', 'intro', 'cards');
  CREATE TYPE "public"."enum__pages_v_blocks_thesis_segments_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_event_strip_show" AS ENUM('recent', 'upcoming');
  CREATE TYPE "public"."enum__pages_v_blocks_sponsors_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_footer_social_links_platform" AS ENUM('instagram', 'linkedin', 'github', 'x', 'email', 'website');
  ALTER TYPE "public"."enum_pages_hero_type" ADD VALUE 'home' BEFORE 'highImpact';
  ALTER TYPE "public"."enum__pages_v_version_hero_type" ADD VALUE 'home' BEFORE 'highImpact';
  ALTER TYPE "public"."enum_team_tier" ADD VALUE 'faculty';
  ALTER TYPE "public"."enum_team_department" ADD VALUE 'events';
  ALTER TYPE "public"."enum_team_department" ADD VALUE 'marketing';
  ALTER TYPE "public"."enum_team_department" ADD VALUE 'documentation';
  ALTER TYPE "public"."enum_team_department" ADD VALUE 'hr';
  ALTER TYPE "public"."enum_team_department" ADD VALUE 'socialMedia';
  ALTER TYPE "public"."enum_team_department" ADD VALUE 'content';
  ALTER TYPE "public"."enum__team_v_version_tier" ADD VALUE 'faculty';
  ALTER TYPE "public"."enum__team_v_version_department" ADD VALUE 'events';
  ALTER TYPE "public"."enum__team_v_version_department" ADD VALUE 'marketing';
  ALTER TYPE "public"."enum__team_v_version_department" ADD VALUE 'documentation';
  ALTER TYPE "public"."enum__team_v_version_department" ADD VALUE 'hr';
  ALTER TYPE "public"."enum__team_v_version_department" ADD VALUE 'socialMedia';
  ALTER TYPE "public"."enum__team_v_version_department" ADD VALUE 'content';
  CREATE TABLE "pages_blocks_thesis_segments_discs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer
  );
  
  CREATE TABLE "pages_blocks_thesis_segments" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"highlight" varchar,
  	"enable_link" boolean,
  	"link_type" "enum_pages_blocks_thesis_segments_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"discs_label" varchar
  );
  
  CREATE TABLE "pages_blocks_thesis" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_event_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Recent events',
  	"intro" varchar,
  	"show" "enum_pages_blocks_event_strip_show" DEFAULT 'recent',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_sponsors_sponsors" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"url" varchar,
  	"logo_id" integer,
  	"color" varchar
  );
  
  CREATE TABLE "pages_blocks_sponsors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Supported by our sponsors',
  	"note" varchar,
  	"enable_link" boolean,
  	"link_type" "enum_pages_blocks_sponsors_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_speakers_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"organisation" varchar,
  	"event" varchar,
  	"year" varchar,
  	"photo_id" integer
  );
  
  CREATE TABLE "pages_blocks_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Past speakers and guests',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_quotes_quotes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"name" varchar,
  	"role" varchar,
  	"source_label" varchar,
  	"source_url" varchar
  );
  
  CREATE TABLE "pages_blocks_quotes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'In their words',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_initiatives_initiatives" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"url" varchar,
  	"description" varchar,
  	"logo_id" integer
  );
  
  CREATE TABLE "pages_blocks_initiatives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_history_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" varchar,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "pages_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"label" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_community" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Join the community',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_thesis_segments_discs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_thesis_segments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"highlight" varchar,
  	"enable_link" boolean,
  	"link_type" "enum__pages_v_blocks_thesis_segments_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"discs_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_thesis" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_event_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Recent events',
  	"intro" varchar,
  	"show" "enum__pages_v_blocks_event_strip_show" DEFAULT 'recent',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_sponsors_sponsors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"url" varchar,
  	"logo_id" integer,
  	"color" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_sponsors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Supported by our sponsors',
  	"note" varchar,
  	"enable_link" boolean,
  	"link_type" "enum__pages_v_blocks_sponsors_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_speakers_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"organisation" varchar,
  	"event" varchar,
  	"year" varchar,
  	"photo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_speakers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Past speakers and guests',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_quotes_quotes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"name" varchar,
  	"role" varchar,
  	"source_label" varchar,
  	"source_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_quotes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'In their words',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_initiatives_initiatives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"url" varchar,
  	"description" varchar,
  	"logo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_initiatives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" varchar,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"label" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_community" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar DEFAULT 'Join the community',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "footer_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_footer_social_links_platform" DEFAULT 'website' NOT NULL,
  	"url" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"description" varchar
  );
  
  ALTER TABLE "pages_blocks_content_columns" ADD COLUMN "media_id" integer;
  ALTER TABLE "pages_blocks_content" ADD COLUMN "appearance" "enum_pages_blocks_content_appearance" DEFAULT 'default';
  ALTER TABLE "pages_blocks_content" ADD COLUMN "heading" varchar;
  ALTER TABLE "pages_blocks_content" ADD COLUMN "description" varchar;
  ALTER TABLE "pages_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "_pages_v_blocks_content_columns" ADD COLUMN "media_id" integer;
  ALTER TABLE "_pages_v_blocks_content" ADD COLUMN "appearance" "enum__pages_v_blocks_content_appearance" DEFAULT 'default';
  ALTER TABLE "_pages_v_blocks_content" ADD COLUMN "heading" varchar;
  ALTER TABLE "_pages_v_blocks_content" ADD COLUMN "description" varchar;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "team" ADD COLUMN "position" varchar;
  ALTER TABLE "_team_v" ADD COLUMN "version_position" varchar;
  ALTER TABLE "header_nav_items" ADD COLUMN "highlight" boolean;
  ALTER TABLE "footer" ADD COLUMN "address" varchar;
  ALTER TABLE "footer" ADD COLUMN "email" varchar;
  ALTER TABLE "pages_blocks_thesis_segments_discs" ADD CONSTRAINT "pages_blocks_thesis_segments_discs_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_thesis_segments_discs" ADD CONSTRAINT "pages_blocks_thesis_segments_discs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_thesis_segments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_thesis_segments" ADD CONSTRAINT "pages_blocks_thesis_segments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_thesis"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_thesis" ADD CONSTRAINT "pages_blocks_thesis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_event_strip" ADD CONSTRAINT "pages_blocks_event_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_sponsors_sponsors" ADD CONSTRAINT "pages_blocks_sponsors_sponsors_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_sponsors_sponsors" ADD CONSTRAINT "pages_blocks_sponsors_sponsors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_sponsors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_sponsors" ADD CONSTRAINT "pages_blocks_sponsors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_speakers_speakers" ADD CONSTRAINT "pages_blocks_speakers_speakers_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_speakers_speakers" ADD CONSTRAINT "pages_blocks_speakers_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_speakers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_speakers" ADD CONSTRAINT "pages_blocks_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_quotes_quotes" ADD CONSTRAINT "pages_blocks_quotes_quotes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_quotes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_quotes" ADD CONSTRAINT "pages_blocks_quotes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_initiatives_initiatives" ADD CONSTRAINT "pages_blocks_initiatives_initiatives_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_initiatives_initiatives" ADD CONSTRAINT "pages_blocks_initiatives_initiatives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_initiatives" ADD CONSTRAINT "pages_blocks_initiatives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_timeline" ADD CONSTRAINT "pages_blocks_history_timeline_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_timeline" ADD CONSTRAINT "pages_blocks_history_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history" ADD CONSTRAINT "pages_blocks_history_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_history" ADD CONSTRAINT "pages_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_community" ADD CONSTRAINT "pages_blocks_community_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_thesis_segments_discs" ADD CONSTRAINT "_pages_v_blocks_thesis_segments_discs_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_thesis_segments_discs" ADD CONSTRAINT "_pages_v_blocks_thesis_segments_discs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_thesis_segments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_thesis_segments" ADD CONSTRAINT "_pages_v_blocks_thesis_segments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_thesis"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_thesis" ADD CONSTRAINT "_pages_v_blocks_thesis_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_event_strip" ADD CONSTRAINT "_pages_v_blocks_event_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_sponsors_sponsors" ADD CONSTRAINT "_pages_v_blocks_sponsors_sponsors_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_sponsors_sponsors" ADD CONSTRAINT "_pages_v_blocks_sponsors_sponsors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_sponsors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_sponsors" ADD CONSTRAINT "_pages_v_blocks_sponsors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_speakers_speakers" ADD CONSTRAINT "_pages_v_blocks_speakers_speakers_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_speakers_speakers" ADD CONSTRAINT "_pages_v_blocks_speakers_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_speakers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_speakers" ADD CONSTRAINT "_pages_v_blocks_speakers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_quotes_quotes" ADD CONSTRAINT "_pages_v_blocks_quotes_quotes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_quotes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_quotes" ADD CONSTRAINT "_pages_v_blocks_quotes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_initiatives_initiatives" ADD CONSTRAINT "_pages_v_blocks_initiatives_initiatives_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_initiatives_initiatives" ADD CONSTRAINT "_pages_v_blocks_initiatives_initiatives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_initiatives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_initiatives" ADD CONSTRAINT "_pages_v_blocks_initiatives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_timeline" ADD CONSTRAINT "_pages_v_blocks_history_timeline_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_timeline" ADD CONSTRAINT "_pages_v_blocks_history_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history" ADD CONSTRAINT "_pages_v_blocks_history_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history" ADD CONSTRAINT "_pages_v_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_community" ADD CONSTRAINT "_pages_v_blocks_community_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_social_links" ADD CONSTRAINT "footer_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_thesis_segments_discs_order_idx" ON "pages_blocks_thesis_segments_discs" USING btree ("_order");
  CREATE INDEX "pages_blocks_thesis_segments_discs_parent_id_idx" ON "pages_blocks_thesis_segments_discs" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_thesis_segments_discs_logo_idx" ON "pages_blocks_thesis_segments_discs" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_thesis_segments_order_idx" ON "pages_blocks_thesis_segments" USING btree ("_order");
  CREATE INDEX "pages_blocks_thesis_segments_parent_id_idx" ON "pages_blocks_thesis_segments" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_thesis_order_idx" ON "pages_blocks_thesis" USING btree ("_order");
  CREATE INDEX "pages_blocks_thesis_parent_id_idx" ON "pages_blocks_thesis" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_thesis_path_idx" ON "pages_blocks_thesis" USING btree ("_path");
  CREATE INDEX "pages_blocks_event_strip_order_idx" ON "pages_blocks_event_strip" USING btree ("_order");
  CREATE INDEX "pages_blocks_event_strip_parent_id_idx" ON "pages_blocks_event_strip" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_event_strip_path_idx" ON "pages_blocks_event_strip" USING btree ("_path");
  CREATE INDEX "pages_blocks_sponsors_sponsors_order_idx" ON "pages_blocks_sponsors_sponsors" USING btree ("_order");
  CREATE INDEX "pages_blocks_sponsors_sponsors_parent_id_idx" ON "pages_blocks_sponsors_sponsors" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_sponsors_sponsors_logo_idx" ON "pages_blocks_sponsors_sponsors" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_sponsors_order_idx" ON "pages_blocks_sponsors" USING btree ("_order");
  CREATE INDEX "pages_blocks_sponsors_parent_id_idx" ON "pages_blocks_sponsors" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_sponsors_path_idx" ON "pages_blocks_sponsors" USING btree ("_path");
  CREATE INDEX "pages_blocks_speakers_speakers_order_idx" ON "pages_blocks_speakers_speakers" USING btree ("_order");
  CREATE INDEX "pages_blocks_speakers_speakers_parent_id_idx" ON "pages_blocks_speakers_speakers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_speakers_speakers_photo_idx" ON "pages_blocks_speakers_speakers" USING btree ("photo_id");
  CREATE INDEX "pages_blocks_speakers_order_idx" ON "pages_blocks_speakers" USING btree ("_order");
  CREATE INDEX "pages_blocks_speakers_parent_id_idx" ON "pages_blocks_speakers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_speakers_path_idx" ON "pages_blocks_speakers" USING btree ("_path");
  CREATE INDEX "pages_blocks_quotes_quotes_order_idx" ON "pages_blocks_quotes_quotes" USING btree ("_order");
  CREATE INDEX "pages_blocks_quotes_quotes_parent_id_idx" ON "pages_blocks_quotes_quotes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quotes_order_idx" ON "pages_blocks_quotes" USING btree ("_order");
  CREATE INDEX "pages_blocks_quotes_parent_id_idx" ON "pages_blocks_quotes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quotes_path_idx" ON "pages_blocks_quotes" USING btree ("_path");
  CREATE INDEX "pages_blocks_initiatives_initiatives_order_idx" ON "pages_blocks_initiatives_initiatives" USING btree ("_order");
  CREATE INDEX "pages_blocks_initiatives_initiatives_parent_id_idx" ON "pages_blocks_initiatives_initiatives" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_initiatives_initiatives_logo_idx" ON "pages_blocks_initiatives_initiatives" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_initiatives_order_idx" ON "pages_blocks_initiatives" USING btree ("_order");
  CREATE INDEX "pages_blocks_initiatives_parent_id_idx" ON "pages_blocks_initiatives" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_initiatives_path_idx" ON "pages_blocks_initiatives" USING btree ("_path");
  CREATE INDEX "pages_blocks_history_timeline_order_idx" ON "pages_blocks_history_timeline" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_timeline_parent_id_idx" ON "pages_blocks_history_timeline" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_timeline_image_idx" ON "pages_blocks_history_timeline" USING btree ("image_id");
  CREATE INDEX "pages_blocks_history_order_idx" ON "pages_blocks_history" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_parent_id_idx" ON "pages_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_path_idx" ON "pages_blocks_history" USING btree ("_path");
  CREATE INDEX "pages_blocks_history_media_idx" ON "pages_blocks_history" USING btree ("media_id");
  CREATE INDEX "pages_blocks_community_order_idx" ON "pages_blocks_community" USING btree ("_order");
  CREATE INDEX "pages_blocks_community_parent_id_idx" ON "pages_blocks_community" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_community_path_idx" ON "pages_blocks_community" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_thesis_segments_discs_order_idx" ON "_pages_v_blocks_thesis_segments_discs" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_thesis_segments_discs_parent_id_idx" ON "_pages_v_blocks_thesis_segments_discs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thesis_segments_discs_logo_idx" ON "_pages_v_blocks_thesis_segments_discs" USING btree ("logo_id");
  CREATE INDEX "_pages_v_blocks_thesis_segments_order_idx" ON "_pages_v_blocks_thesis_segments" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_thesis_segments_parent_id_idx" ON "_pages_v_blocks_thesis_segments" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thesis_order_idx" ON "_pages_v_blocks_thesis" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_thesis_parent_id_idx" ON "_pages_v_blocks_thesis" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thesis_path_idx" ON "_pages_v_blocks_thesis" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_event_strip_order_idx" ON "_pages_v_blocks_event_strip" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_event_strip_parent_id_idx" ON "_pages_v_blocks_event_strip" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_event_strip_path_idx" ON "_pages_v_blocks_event_strip" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_sponsors_sponsors_order_idx" ON "_pages_v_blocks_sponsors_sponsors" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_sponsors_sponsors_parent_id_idx" ON "_pages_v_blocks_sponsors_sponsors" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_sponsors_sponsors_logo_idx" ON "_pages_v_blocks_sponsors_sponsors" USING btree ("logo_id");
  CREATE INDEX "_pages_v_blocks_sponsors_order_idx" ON "_pages_v_blocks_sponsors" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_sponsors_parent_id_idx" ON "_pages_v_blocks_sponsors" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_sponsors_path_idx" ON "_pages_v_blocks_sponsors" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_speakers_speakers_order_idx" ON "_pages_v_blocks_speakers_speakers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_speakers_speakers_parent_id_idx" ON "_pages_v_blocks_speakers_speakers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_speakers_speakers_photo_idx" ON "_pages_v_blocks_speakers_speakers" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_speakers_order_idx" ON "_pages_v_blocks_speakers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_speakers_parent_id_idx" ON "_pages_v_blocks_speakers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_speakers_path_idx" ON "_pages_v_blocks_speakers" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_quotes_quotes_order_idx" ON "_pages_v_blocks_quotes_quotes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quotes_quotes_parent_id_idx" ON "_pages_v_blocks_quotes_quotes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quotes_order_idx" ON "_pages_v_blocks_quotes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quotes_parent_id_idx" ON "_pages_v_blocks_quotes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quotes_path_idx" ON "_pages_v_blocks_quotes" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_initiatives_initiatives_order_idx" ON "_pages_v_blocks_initiatives_initiatives" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_initiatives_initiatives_parent_id_idx" ON "_pages_v_blocks_initiatives_initiatives" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_initiatives_initiatives_logo_idx" ON "_pages_v_blocks_initiatives_initiatives" USING btree ("logo_id");
  CREATE INDEX "_pages_v_blocks_initiatives_order_idx" ON "_pages_v_blocks_initiatives" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_initiatives_parent_id_idx" ON "_pages_v_blocks_initiatives" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_initiatives_path_idx" ON "_pages_v_blocks_initiatives" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_history_timeline_order_idx" ON "_pages_v_blocks_history_timeline" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_timeline_parent_id_idx" ON "_pages_v_blocks_history_timeline" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_timeline_image_idx" ON "_pages_v_blocks_history_timeline" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_history_order_idx" ON "_pages_v_blocks_history" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_parent_id_idx" ON "_pages_v_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_path_idx" ON "_pages_v_blocks_history" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_history_media_idx" ON "_pages_v_blocks_history" USING btree ("media_id");
  CREATE INDEX "_pages_v_blocks_community_order_idx" ON "_pages_v_blocks_community" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_community_parent_id_idx" ON "_pages_v_blocks_community" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_community_path_idx" ON "_pages_v_blocks_community" USING btree ("_path");
  CREATE INDEX "footer_social_links_order_idx" ON "footer_social_links" USING btree ("_order");
  CREATE INDEX "footer_social_links_parent_id_idx" ON "footer_social_links" USING btree ("_parent_id");
  ALTER TABLE "pages_blocks_content_columns" ADD CONSTRAINT "pages_blocks_content_columns_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_columns" ADD CONSTRAINT "_pages_v_blocks_content_columns_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_content_columns_media_idx" ON "pages_blocks_content_columns" USING btree ("media_id");
  CREATE INDEX "pages_rels_media_id_idx" ON "pages_rels" USING btree ("media_id");
  CREATE INDEX "_pages_v_blocks_content_columns_media_idx" ON "_pages_v_blocks_content_columns" USING btree ("media_id");
  CREATE INDEX "_pages_v_rels_media_id_idx" ON "_pages_v_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_thesis_segments_discs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_thesis_segments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_thesis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_event_strip" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_sponsors_sponsors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_sponsors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_speakers_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_quotes_quotes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_quotes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_initiatives_initiatives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_initiatives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_history_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_community" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_thesis_segments_discs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_thesis_segments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_thesis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_event_strip" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_sponsors_sponsors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_sponsors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_speakers_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_speakers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_quotes_quotes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_quotes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_initiatives_initiatives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_initiatives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_history_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_history" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_community" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "footer_social_links" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_thesis_segments_discs" CASCADE;
  DROP TABLE "pages_blocks_thesis_segments" CASCADE;
  DROP TABLE "pages_blocks_thesis" CASCADE;
  DROP TABLE "pages_blocks_event_strip" CASCADE;
  DROP TABLE "pages_blocks_sponsors_sponsors" CASCADE;
  DROP TABLE "pages_blocks_sponsors" CASCADE;
  DROP TABLE "pages_blocks_speakers_speakers" CASCADE;
  DROP TABLE "pages_blocks_speakers" CASCADE;
  DROP TABLE "pages_blocks_quotes_quotes" CASCADE;
  DROP TABLE "pages_blocks_quotes" CASCADE;
  DROP TABLE "pages_blocks_initiatives_initiatives" CASCADE;
  DROP TABLE "pages_blocks_initiatives" CASCADE;
  DROP TABLE "pages_blocks_history_timeline" CASCADE;
  DROP TABLE "pages_blocks_history" CASCADE;
  DROP TABLE "pages_blocks_community" CASCADE;
  DROP TABLE "_pages_v_blocks_thesis_segments_discs" CASCADE;
  DROP TABLE "_pages_v_blocks_thesis_segments" CASCADE;
  DROP TABLE "_pages_v_blocks_thesis" CASCADE;
  DROP TABLE "_pages_v_blocks_event_strip" CASCADE;
  DROP TABLE "_pages_v_blocks_sponsors_sponsors" CASCADE;
  DROP TABLE "_pages_v_blocks_sponsors" CASCADE;
  DROP TABLE "_pages_v_blocks_speakers_speakers" CASCADE;
  DROP TABLE "_pages_v_blocks_speakers" CASCADE;
  DROP TABLE "_pages_v_blocks_quotes_quotes" CASCADE;
  DROP TABLE "_pages_v_blocks_quotes" CASCADE;
  DROP TABLE "_pages_v_blocks_initiatives_initiatives" CASCADE;
  DROP TABLE "_pages_v_blocks_initiatives" CASCADE;
  DROP TABLE "_pages_v_blocks_history_timeline" CASCADE;
  DROP TABLE "_pages_v_blocks_history" CASCADE;
  DROP TABLE "_pages_v_blocks_community" CASCADE;
  DROP TABLE "footer_social_links" CASCADE;
  ALTER TABLE "pages_blocks_content_columns" DROP CONSTRAINT "pages_blocks_content_columns_media_id_media_id_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_media_fk";
  
  ALTER TABLE "_pages_v_blocks_content_columns" DROP CONSTRAINT "_pages_v_blocks_content_columns_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_media_fk";
  
  ALTER TABLE "pages" ALTER COLUMN "hero_type" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "hero_type" SET DEFAULT 'lowImpact'::text;
  DROP TYPE "public"."enum_pages_hero_type";
  CREATE TYPE "public"."enum_pages_hero_type" AS ENUM('none', 'highImpact', 'mediumImpact', 'lowImpact');
  ALTER TABLE "pages" ALTER COLUMN "hero_type" SET DEFAULT 'lowImpact'::"public"."enum_pages_hero_type";
  ALTER TABLE "pages" ALTER COLUMN "hero_type" SET DATA TYPE "public"."enum_pages_hero_type" USING "hero_type"::"public"."enum_pages_hero_type";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_hero_type" SET DATA TYPE text;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_hero_type" SET DEFAULT 'lowImpact'::text;
  DROP TYPE "public"."enum__pages_v_version_hero_type";
  CREATE TYPE "public"."enum__pages_v_version_hero_type" AS ENUM('none', 'highImpact', 'mediumImpact', 'lowImpact');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_hero_type" SET DEFAULT 'lowImpact'::"public"."enum__pages_v_version_hero_type";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_hero_type" SET DATA TYPE "public"."enum__pages_v_version_hero_type" USING "version_hero_type"::"public"."enum__pages_v_version_hero_type";
  ALTER TABLE "team" ALTER COLUMN "tier" SET DATA TYPE text;
  ALTER TABLE "team" ALTER COLUMN "tier" SET DEFAULT 'teamMember'::text;
  DROP TYPE "public"."enum_team_tier";
  CREATE TYPE "public"."enum_team_tier" AS ENUM('governingBody', 'teamMember');
  ALTER TABLE "team" ALTER COLUMN "tier" SET DEFAULT 'teamMember'::"public"."enum_team_tier";
  ALTER TABLE "team" ALTER COLUMN "tier" SET DATA TYPE "public"."enum_team_tier" USING "tier"::"public"."enum_team_tier";
  ALTER TABLE "team" ALTER COLUMN "department" SET DATA TYPE text;
  DROP TYPE "public"."enum_team_department";
  CREATE TYPE "public"."enum_team_department" AS ENUM('technical', 'design', 'prMedia', 'operations');
  ALTER TABLE "team" ALTER COLUMN "department" SET DATA TYPE "public"."enum_team_department" USING "department"::"public"."enum_team_department";
  ALTER TABLE "_team_v" ALTER COLUMN "version_tier" SET DATA TYPE text;
  ALTER TABLE "_team_v" ALTER COLUMN "version_tier" SET DEFAULT 'teamMember'::text;
  DROP TYPE "public"."enum__team_v_version_tier";
  CREATE TYPE "public"."enum__team_v_version_tier" AS ENUM('governingBody', 'teamMember');
  ALTER TABLE "_team_v" ALTER COLUMN "version_tier" SET DEFAULT 'teamMember'::"public"."enum__team_v_version_tier";
  ALTER TABLE "_team_v" ALTER COLUMN "version_tier" SET DATA TYPE "public"."enum__team_v_version_tier" USING "version_tier"::"public"."enum__team_v_version_tier";
  ALTER TABLE "_team_v" ALTER COLUMN "version_department" SET DATA TYPE text;
  DROP TYPE "public"."enum__team_v_version_department";
  CREATE TYPE "public"."enum__team_v_version_department" AS ENUM('technical', 'design', 'prMedia', 'operations');
  ALTER TABLE "_team_v" ALTER COLUMN "version_department" SET DATA TYPE "public"."enum__team_v_version_department" USING "version_department"::"public"."enum__team_v_version_department";
  DROP INDEX "pages_blocks_content_columns_media_idx";
  DROP INDEX "pages_rels_media_id_idx";
  DROP INDEX "_pages_v_blocks_content_columns_media_idx";
  DROP INDEX "_pages_v_rels_media_id_idx";
  ALTER TABLE "pages_blocks_content_columns" DROP COLUMN "media_id";
  ALTER TABLE "pages_blocks_content" DROP COLUMN "appearance";
  ALTER TABLE "pages_blocks_content" DROP COLUMN "heading";
  ALTER TABLE "pages_blocks_content" DROP COLUMN "description";
  ALTER TABLE "pages_rels" DROP COLUMN "media_id";
  ALTER TABLE "_pages_v_blocks_content_columns" DROP COLUMN "media_id";
  ALTER TABLE "_pages_v_blocks_content" DROP COLUMN "appearance";
  ALTER TABLE "_pages_v_blocks_content" DROP COLUMN "heading";
  ALTER TABLE "_pages_v_blocks_content" DROP COLUMN "description";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "media_id";
  ALTER TABLE "team" DROP COLUMN "position";
  ALTER TABLE "_team_v" DROP COLUMN "version_position";
  ALTER TABLE "header_nav_items" DROP COLUMN "highlight";
  ALTER TABLE "footer" DROP COLUMN "address";
  ALTER TABLE "footer" DROP COLUMN "email";
  DROP TYPE "public"."enum_pages_blocks_content_appearance";
  DROP TYPE "public"."enum_pages_blocks_thesis_segments_link_type";
  DROP TYPE "public"."enum_pages_blocks_event_strip_show";
  DROP TYPE "public"."enum_pages_blocks_sponsors_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_content_appearance";
  DROP TYPE "public"."enum__pages_v_blocks_thesis_segments_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_event_strip_show";
  DROP TYPE "public"."enum__pages_v_blocks_sponsors_link_type";
  DROP TYPE "public"."enum_footer_social_links_platform";`)
}
