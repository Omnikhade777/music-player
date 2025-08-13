"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Button from "./Button";

const Appbar = () => {
  const session = useSession();
  
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-transparent">
   
      <div className="flex items-center">
        <span className="text-2xl font-bold  bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 bg-clip-text text-transparent">
          Ampverse
        </span>
      </div>

     
      <div className="flex items-center gap-4">
        {session.data?.user ? (
          <Button
            className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 text-white px-6 py-3 rounded-lg font-semibold"
            label="Logout"
            onClick={() => signOut()}
          />
        ) : (
          <Button
            className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 text-white px-6 py-3 rounded-lg font-semibold"
            label="Sign In"
            onClick={() => signIn()}
          />
        )}
      </div>
    </div>
  );
};

export default Appbar;