-- CreateTable
CREATE TABLE "laporan" (
    "id" VARCHAR(40) NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "PK_6ebe395e6b40b60caab17b31a5d" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fasilitas" (
    "id" VARCHAR(40) NOT NULL,
    "nama" VARCHAR(150) NOT NULL,
    "lokasi" VARCHAR(150) NOT NULL,
    "kapasitas" VARCHAR(80) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "suhuPendingin" DOUBLE PRECISION,

    CONSTRAINT "PK_3a0b407aa9680dca8f38e337d58" PRIMARY KEY ("id")
);
