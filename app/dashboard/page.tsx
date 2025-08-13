"use client";

import axios from "axios";
import { useEffect, useState, FormEvent } from "react";
import { ArrowUpIcon, SkipForwardIcon } from "lucide-react";
import YouTube from "react-youtube";
import { useSession } from "next-auth/react";

interface Stream {
  id: string;
  url: string;
  title?: string;
  bigImg?: string;
  smallImg?: string;
  upvote?: number;
  haveupvoted?: boolean;
}

const Dashboard = () => {
  const [queue, setQueue] = useState<Stream[]>([]);
  const [nowPlaying, setNowPlaying] = useState<Stream | null>(null);
  const [inputLink, setInputLink] = useState("");
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  const userId = (session?.user as { id?: string })?.id;

  useEffect(() => {
    loadQueue();
  }, []);

  const loadQueue = async () => {
    try {
      const res = await axios.get("/api/streams/my");
      const normalized: Stream[] = res.data.streams.map((song: Stream) => ({
        ...song,
        upvote: song.upvote ?? 0,
        haveupvoted: song.haveupvoted ?? false,
      }));
      const sorted = normalized.sort((a, b) => (b.upvote ?? 0) - (a.upvote ?? 0));
      setQueue(sorted);
      if (sorted.length > 0) setNowPlaying(sorted[0]);
    } catch (error) {
      console.error("Failed to load queue:", error);
    }
  };

  const toggleUpvote = async (streamId: string, hasUpvoted = false) => {
    try {
      const url = hasUpvoted ? "/api/streams/downvote" : "/api/streams/upvote";
      await axios.post(url, { streamId });

      const updated = queue.map((song) =>
        song.id === streamId
          ? {
              ...song,
              upvote: (song.upvote ?? 0) + (hasUpvoted ? -1 : 1),
              haveupvoted: !hasUpvoted,
            }
          : song
      );

      const sorted = updated.sort((a, b) => (b.upvote ?? 0) - (a.upvote ?? 0));
      setQueue(sorted);
      setNowPlaying(sorted[0]);
    } catch (err) {
      console.error("Upvote error:", err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const match = inputLink.match(
      /^(?:https?:\/\/)?(?:www\.)?(?:m\.)?(?:youtu(?:be)?\.com\/(?:v\/|embed\/|watch(?:\/|\?v=))|youtu\.be\/)((?:\w|-){11})/
    );

    if (!match || !userId) {
      console.error("Invalid YouTube URL or missing user");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post("/api/streams", {
        creatorId: userId,
        url: inputLink,
      });

      const newSong: Stream = {
        ...res.data.stream,
        upvote: res.data.stream.upvote ?? 0,
        haveupvoted: false,
      };

      const updated = [...queue, newSong];
      const sorted = updated.sort((a, b) => (b.upvote ?? 0) - (a.upvote ?? 0));
      setQueue(sorted);
      if (!nowPlaying) setNowPlaying(newSong);
      setInputLink("");
    } catch (err) {
      console.error("Failed to add song:", err);
    }

    setLoading(false);
  };

  const handleNext = async () => {
    if (!nowPlaying) return;

    let updated = nowPlaying;

    if (nowPlaying.haveupvoted) {
      try {
        await axios.post("/api/streams/downvote", { streamId: nowPlaying.id });
        updated = {
          ...nowPlaying,
          upvote: (nowPlaying.upvote ?? 1) - 1,
          haveupvoted: false,
        };
      } catch (err) {
        console.error("Failed to downvote on skip:", err);
      }
    }

    const remaining = queue.filter((song) => song.id !== nowPlaying.id);
    const reordered = [...remaining, updated];
    setQueue(reordered);
    setNowPlaying(reordered[0]);
  };

  const handleVideoEnd = handleNext;

  const handleDelete = async (streamId: string) => {
    try {
      await axios.delete("/api/streams", { data: { streamId } });
      const updated = queue.filter((song) => song.id !== streamId);
      setQueue(updated);
      if (nowPlaying?.id === streamId) {
        setNowPlaying(updated[0] || null);
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const extractVideoId = (url: string): string => {
    const match = url.match(/(?:youtube\.com.*(?:\?|&)v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match?.[1] ?? "";
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <span className="text-2xl font-bold bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 bg-clip-text text-transparent">
          Ampverse
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-4 items-center mb-8">
        <input
          type="text"
          value={inputLink}
          onChange={(e) => setInputLink(e.target.value)}
          placeholder="Paste YouTube link here"
          className="w-full p-3 rounded-md bg-gray-900 text-white placeholder-gray-500 outline-none"
        />
        <button
          type="submit"
          className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400  px-5 py-3 rounded-md font-semibold"
        >
          {loading ? "Adding..." : "Add"}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4">🎶 Upcoming Songs</h2>
          <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2">
            {queue.map((song) => (
              <div
                key={song.id}
                className="flex items-center gap-4 bg-gray-900 p-4 rounded-lg shadow"
              >
                <img
                  src={song.bigImg || song.smallImg || "/fallback.png"}
                  alt={song.title ?? "No title"}
                  className="w-24 h-24 rounded-md object-cover"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-white">{song.title}</h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-300">
                    <button
                      onClick={() => toggleUpvote(song.id, song.haveupvoted)}
                      className={`flex items-center gap-1 px-2 py-1 rounded ${
                        song.haveupvoted
                          ? "bg-green-700 hover:bg-green-800"
                          : "bg-gray-800 hover:bg-gray-700"
                      }`}
                    >
                      <ArrowUpIcon className="w-4 h-4" />
                      {song.upvote ?? 0}
                    </button>
                    <button
                      onClick={() => handleDelete(song.id)}
                      className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 text-white px-3 py-1 rounded-md"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-1">
          <h2 className="text-xl font-semibold mb-4">▶️ Now Playing</h2>
          <div className="bg-gray-900 p-4 rounded-lg h-full flex flex-col items-center">
            {nowPlaying ? (
              <>
                <YouTube
                  videoId={extractVideoId(nowPlaying.url)}
                  onEnd={handleVideoEnd}
                  opts={{
                    width: "100%",
                    height: "240",
                    playerVars: { autoplay: 1, controls: 1 },
                  }}
                  className="mb-4 rounded-md overflow-hidden w-full"
                />
                <div className="text-center text-white text-lg font-medium mb-4">
                  {nowPlaying.title}
                </div>
                <button
                  onClick={handleNext}
                  className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-400 px-4 py-2 rounded-md font-semibold text-white flex items-center gap-2"
                >
                  <SkipForwardIcon className="w-4 h-4" />
                  Next
                </button>
              </>
            ) : (
              <div className="h-32 bg-gray-800 flex items-center justify-center rounded-md text-gray-400 w-full">
                No video playing
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
