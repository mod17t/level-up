CREATE TABLE "atelier_projects" (
	"learner_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"files" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"report" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"checked" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"in_gallery" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "atelier_projects_learner_id_slug_pk" PRIMARY KEY("learner_id","slug")
);
--> statement-breakpoint
ALTER TABLE "atelier_projects" ADD CONSTRAINT "atelier_projects_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;