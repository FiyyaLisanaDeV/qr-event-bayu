import { NextResponse } from "next/server";

export function notImplemented(moduleName: string) {
  return NextResponse.json(
    {
      ok: false,
      error: `${moduleName} is not implemented yet.`,
    },
    { status: 501 },
  );
}

export function jsonError(error: string, status = 400) {
  return NextResponse.json(
    {
      ok: false,
      error,
    },
    { status },
  );
}

export function jsonData<T>(data: T, status = 200) {
  return NextResponse.json(
    {
      ok: true,
      data,
    },
    { status },
  );
}
