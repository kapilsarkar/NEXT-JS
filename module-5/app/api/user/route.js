import { headers,cookies } from "next/headers"

export async function GET(request) {
      
    const reqHeaders = await headers();

    const cookieStore = await cookies();
    cookieStore.set("theme","dark");

    const theme = cookieStore.get("theme");
    console.log(theme);
    // const username = request.cookies.get("username");
    // console.log(username);
    //const reqHeaders = new Headers(request.headers)

    console.log(reqHeaders.get("user-agent"))

    return new Response("<h1>Hello World<h1>", {
        headers:{
            "content-type" : "text/html",
            "set-cookie" : "username=kapil",
        }
    })
}
