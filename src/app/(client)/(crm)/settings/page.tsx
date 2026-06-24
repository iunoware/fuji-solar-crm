// import City from "./(components)/City";
// import Users from "./(components)/Users";

// export default function Settings() {
//   return (
//     <section className="bg-white min-h-full">
//       <City />
//       <Users />
//     </section>
//   );
// }

import City from "./(components)/City";
import Users from "./(components)/Users";
import { getRequiredCurrentUser } from "@/lib/current-user";

export default async function Settings() {
  const user = await getRequiredCurrentUser();

  return (
    <section className="min-h-full bg-white">
      {user.role === "SUPER_ADMIN" && (
        <>
          <City />
          <Users />
        </>
      )}
    </section>
  );
}
