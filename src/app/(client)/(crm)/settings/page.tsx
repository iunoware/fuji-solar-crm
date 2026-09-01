import ChannelPartners from "./(components)/ChannelPartners";
import City from "./(components)/City";
import Users from "./(components)/Users";
import { getRequiredCurrentUser } from "@/lib/current-user";

export default async function Settings() {
  const user = await getRequiredCurrentUser();

  if (
    user.role !== "SUPER_ADMIN" &&
    user.role !== "MANAGER" &&
    user.role !== "CITY_ADMIN"
  ) {
    return (
      <section className="flex min-h-full items-center justify-center bg-white px-4">
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-gray-900">Access denied</h1>

          <p className="mt-2 text-sm text-gray-500">
            You don&apos;t have permission to access the settings page.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-full bg-white">
      <City />
      <Users />
      <ChannelPartners />
    </section>
  );
}
