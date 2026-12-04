export async function POST(request) {
  try {
    // 1. Parse incoming JSON body from the client
    const body = await request.json();
    const { title, completed } = body;

    // 2. Database logic goes here...

    // 3. Return JSON response with 201 (Created) status
    return Response.json(
      {
        success: true,
        message: "Todo created successfully",
        todo: { title, completed },
      },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}