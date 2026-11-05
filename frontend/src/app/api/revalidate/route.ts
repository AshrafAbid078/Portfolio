import crypto from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

function isSecretValid(providedSecret: string | null): boolean {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret || !providedSecret) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedSecret);
  const providedBuf = Buffer.from(providedSecret);

  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function POST(request: NextRequest) {
  const secretHeader = request.headers.get("x-revalidate-secret");

  if (!isSecretValid(secretHeader)) {
    return NextResponse.json({ message: "Invalid revalidation secret" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const tags: string[] = Array.isArray(body.tags) ? body.tags : [];
    const paths: string[] = Array.isArray(body.paths) ? body.paths : [];

    for (const tag of tags) {
      if (typeof tag === "string" && tag.trim()) {
        revalidateTag(tag.trim());
      }
    }

    for (const path of paths) {
      if (typeof path === "string" && path.trim()) {
        revalidatePath(path.trim());
      }
    }

    return NextResponse.json({
      revalidated: true,
      tags,
      paths,
      now: Date.now(),
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Malformed revalidation request", error: String(error) },
      { status: 400 }
    );
  }
}

