-- CreateTable
CREATE TABLE IF NOT EXISTS "user_progress" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "quiz_progress" JSONB,
    "email_history" JSONB,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_progress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "user_progress_user_id_key" ON "user_progress"("user_id");

-- AddForeignKey
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
