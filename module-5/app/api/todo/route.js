export async function POST(request) {
    //1. Parse the json body from the client
   const body = await request.json();

   const {title, completed} = body;

   //We can do database logic here, etc


   return Response.json({
        success : true,
        message :"Todo created successfully",
        todo : {
            title,
            completed
        }
   });

   


}