import { Suspense } from "react";

async function Todos() {
  const res = await fetch("https://jsonplaceholder.typicode.com/todos");
  const todos = await res.json();

  return (
    <ul>
      {todos.slice(0, 10).map((t: { id: number; title: string }) => (
        <li key={t.id}>{t.title}</li>
      ))}
    </ul>
  );
}

const HomePage = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-3xl font-bold">Home Page</h1>
      <Suspense fallback={<p>Loading todos...</p>}>
        <Todos />
      </Suspense>
    </main>
  );
};

export default HomePage;