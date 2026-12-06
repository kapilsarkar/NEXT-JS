export async function GET(request) {
  const url = new URL(request.url)
  const {searchParams} = url;
  
  const  apiUrl = new URL("https://jsonplaceholder.typicode.com/todos");

  searchParams.forEach((value,key)=>{
    apiUrl.searchParams.append(key,value)
  })

  const res = await fetch(apiUrl)
  const data = await res.json();

  return Response.json((data))
}
//Query Parameter
//http://localhost:3000/api/hello?userId=1&completed=true