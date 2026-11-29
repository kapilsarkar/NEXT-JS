import Link from "next/link";

const AdminPage = () => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 p-6">
            <h2 className="text-xl font-bold text-amber-950">
                Admin Dashboard
            </h2>
            <p className="mt-1 text-sm text-amber-800">
                Welcome to the admin dashboard! Monitor system metrics and
                manage your team from one place.
            </p>
            <Link href={"/"}>Go to Home Page</Link>
        </div>
    );
};

export default AdminPage;
