"use client";
import { useState } from "react";
import ClientComp from "./components/client-com";

const HomePage = () => {
  const [name, setName] = useState("Kapil");
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-3xl font-bold">Home Page</h1>
      <div>
        <h2>{name}</h2>
        <button onClick={() => setName("Kapil Sarkar")}>Change Name</button>
        <button onClick={()=> alert("Hello Kapil Sarkar")}>Click Me</button>
      </div>
      <div>
        <ClientComp/>
      </div>
    </main>
  );
};

export default HomePage;
