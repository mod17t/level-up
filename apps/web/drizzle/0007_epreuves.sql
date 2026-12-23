CREATE TABLE "exam_answers" (
	"attempt_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"code" text NOT NULL,
	"result" jsonb NOT NULL,
	"score_mille" integer NOT NULL,
	"checks" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "exam_answers_attempt_id_slug_pk" PRIMARY KEY("attempt_id","slug")
);
--> statement-breakpoint
CREATE TABLE "exam_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"learner_id" uuid NOT NULL,
	"level" integer NOT NULL,
	"subjects" jsonb NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"deadline" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone,
	"score_mille" integer,
	"passed" boolean
);
--> statement-breakpoint
CREATE TABLE "learner_levels" (
	"learner_id" uuid NOT NULL,
	"level" integer NOT NULL,
	"obtained_at" timestamp with time zone NOT NULL,
	"attempt_id" uuid,
	CONSTRAINT "learner_levels_learner_id_level_pk" PRIMARY KEY("learner_id","level")
);
--> statement-breakpoint
ALTER TABLE "exam_answers" ADD CONSTRAINT "exam_answers_attempt_id_exam_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."exam_attempts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_attempts" ADD CONSTRAINT "exam_attempts_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learner_levels" ADD CONSTRAINT "learner_levels_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learner_levels" ADD CONSTRAINT "learner_levels_attempt_id_exam_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."exam_attempts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "exam_attempts_open_uq" ON "exam_attempts" USING btree ("learner_id") WHERE finished_at is null;--> statement-breakpoint
CREATE INDEX "exam_attempts_learner_idx" ON "exam_attempts" USING btree ("learner_id","level");