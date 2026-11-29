
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiUrl = process.env.API_URL;

    if (!apiUrl) {
      throw new Error("No está configurada la variable API_URL");
    }

    const response = await fetch(`${apiUrl}/api/products`, {
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Error al consultar productos:", error);

    return NextResponse.json(
      { message: "No fue posible consultar los productos" },
      { status: 500 }
    );
  }
}
