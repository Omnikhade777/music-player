"use client";
import { signIn, useSession } from "next-auth/react";
import Appbar from "./Components/Appbar";
import Button from "./Components/Button";
import {Users,Radio,Headphones} from "lucide-react"; 
import Redirect from "./Components/Redirect";

export default function Home() {
  const session = useSession();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-800 to-black text-white">
      <Appbar/>
      <Redirect/>
      <section className="text-center px-4 mt-20">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
          Let Your Fans Choose the Beat
        </h2>
        <p className="text-lg text-purple-200 mb-8">
          Empower your audience to curate your music stream. Connect with fans like never before.
        </p>

        <div className="flex justify-center gap-4">
          {!session.data?.user && 
            <Button
              className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 text-white px-6 py-3 rounded-lg font-semibold" label="Get Started" onClick={() => signIn()}/>
          }
          <button className=" bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 hover:bg-gray-100 px-6 py-3 rounded-lg font-semibold">
            Learn More
          </button>
        </div>
      </section>
      <section className="mt-24 bg-gray-950 py-20 px-6">
        <h3 className="text-center text-3xl font-bold mb-12 text-white">Key Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center max-w-6xl mx-auto">
          <div>
            <Users className="mx-auto mb-4 h-10 w-10 text-pink-500" />
            <h4 className="text-xl font-semibold mb-2">Fan Interaction</h4>
            <p className="text-gray-400">Let fans choose the music in real time.</p>
          </div>
          <div>
            <Radio className="mx-auto mb-4 h-10 w-10 text-green-400" />
            <h4 className="text-xl font-semibold mb-2">Live Streaming</h4>
            <p className="text-gray-400">Stream your beats with real-time audience input.</p>
          </div>
          <div>
            <Headphones className="mx-auto mb-4 h-10 w-10 text-blue-400" />
            <h4 className="text-xl font-semibold mb-2">High-Quality Audio</h4>
            <p className="text-gray-400">Crystal-clear studio sound.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
