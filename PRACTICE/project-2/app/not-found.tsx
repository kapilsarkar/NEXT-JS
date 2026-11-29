import Image from "next/image";
import Link from "next/link";

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Image alt="Page not found" height={400} src="/not-found.svg" width={400}/>
      <h1 className="text-4xl font-bold mt-4">404 — Page Not Found</h1>
      <Link className="mt-4 underline" href="/">
        Go To Home
      </Link>
    </div>
  );
};

export default NotFoundPage;