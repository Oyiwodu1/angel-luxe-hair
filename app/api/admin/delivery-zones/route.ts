import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin, requestOriginAllowed } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const zones = await prisma.deliveryZone.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    return NextResponse.json({ zones });
  } catch (error) { return apiError(error); }
}

export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const body = await request.json();
    const state = typeof body.state === "string" ? body.state.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const fee = Number(body.fee);
    const sortOrder = Number(body.sortOrder ?? 0);
    if (state.length < 2 || state.length > 100 || name.length < 2 || name.length > 100 || !Number.isSafeInteger(fee) || fee < 0 || !Number.isSafeInteger(sortOrder) || sortOrder < 0) {
      return NextResponse.json({ error: "Enter an area name and a valid delivery fee in naira." }, { status: 400 });
    }
    const zone = await prisma.deliveryZone.create({ data: { state, name, fee, sortOrder, active: body.active !== false } });
    return NextResponse.json({ zone }, { status: 201 });
  } catch (error) { return apiError(error); }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const body = await request.json();
    if (typeof body.id !== "string" || !body.id) return NextResponse.json({ error: "Delivery area ID is required." }, { status: 400 });
    const data: { state?: string; name?: string; fee?: number; active?: boolean; sortOrder?: number } = {};
    if (body.state !== undefined) {
      if (typeof body.state !== "string" || body.state.trim().length < 2 || body.state.trim().length > 100) return NextResponse.json({ error: "Choose a valid state." }, { status: 400 });
      data.state = body.state.trim();
    }
    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 100) return NextResponse.json({ error: "Enter a valid area name." }, { status: 400 });
      data.name = body.name.trim();
    }
    if (body.fee !== undefined) {
      const fee = Number(body.fee);
      if (!Number.isSafeInteger(fee) || fee < 0) return NextResponse.json({ error: "Delivery fee must be a non-negative whole number in naira." }, { status: 400 });
      data.fee = fee;
    }
    if (body.active !== undefined) {
      if (typeof body.active !== "boolean") return NextResponse.json({ error: "Invalid active setting." }, { status: 400 });
      data.active = body.active;
    }
    if (body.sortOrder !== undefined) {
      const sortOrder = Number(body.sortOrder);
      if (!Number.isSafeInteger(sortOrder) || sortOrder < 0) return NextResponse.json({ error: "Sort order must be a non-negative whole number." }, { status: 400 });
      data.sortOrder = sortOrder;
    }
    const zone = await prisma.deliveryZone.update({ where: { id: body.id }, data });
    return NextResponse.json({ zone });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const body = await request.json();
    if (typeof body.id !== "string" || !body.id) return NextResponse.json({ error: "Delivery area ID is required." }, { status: 400 });
    await prisma.deliveryZone.delete({ where: { id: body.id } });
    return NextResponse.json({ success: true });
  } catch (error) { return apiError(error); }
}
