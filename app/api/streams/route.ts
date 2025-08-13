import { prismaClient } from "@/app/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import youtubesearchapi from "youtube-search-api";


const YT_REGEX = /^(?:(?:https?:)?\/\/)?(?:www\.)?(?:m\.)?(?:youtu(?:be)?\.com\/(?:v\/|embed\/|watch(?:\/|\?v=))|youtu\.be\/)((?:\w|-){11})(?:\S+)?$/;


const StreamSchema=z.object({
    creatorId:z.string(),
    url:z.string()
})
export async function POST(req: NextRequest) {
  try {
    const data = StreamSchema.parse(await req.json());
    const isYoutube = data.url.match(YT_REGEX);

    if (!isYoutube) {
      return NextResponse.json(
        { message: "Wrong URL format" },
        { status: 411 }
      );
    }

    const extractedId = isYoutube[1];
    const res = await youtubesearchapi.GetVideoDetails(extractedId);
    const thumbnails = res.thumbnail.thumbnails || [];

    thumbnails.sort((a: { width: number }, b: { width: number }) =>
      a.width < b.width ? -1 : 1
    );

    const stream = await prismaClient.stream.create({
      data: {
        userId: data.creatorId,
        url: data.url,
        extractedId,
        type: "Youtube",
        title: res.title ?? "music",
        smallImg: thumbnails.length > 1 ? thumbnails[thumbnails.length - 2].url : thumbnails[thumbnails.length - 1]?.url
         ?? "https://th.bing.com/th/id/R.1d0152d8269d9321cd79397ea3a60087?rik=6ET6e5KJ0g4mlQ&riu=http%3a%2f%2fwallpapercave.com%2fwp%2fjaqkcSk.jpg&ehk=KbIJHXEuGM6DwLfdBm%2bgY6J%2ffcryFKbscLEZET4Mnmo%3d&risl=&pid=ImgRaw&r=0",
        bigImg:thumbnails[thumbnails.length - 1]?.url ??
        "https://th.bing.com/th/id/R.1d0152d8269d9321cd79397ea3a60087?rik=6ET6e5KJ0g4mlQ&riu=http%3a%2f%2fwallpapercave.com%2fwp%2fjaqkcSk.jpg&ehk=KbIJHXEuGM6DwLfdBm%2bgY6J%2ffcryFKbscLEZET4Mnmo%3d&risl=&pid=ImgRaw&r=0",
      },
    });

    return NextResponse.json({
      message: "Added stream",
      stream,
    });
  } catch (e) {
    return NextResponse.json(
      { message: "Error while adding a stream" },
      { status: 411 }
    );
  }
}


export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { streamId } = body;

    if (!streamId) {
      return NextResponse.json({ error: "Missing streamId" }, { status: 400 });
    }

    await prismaClient.stream.delete({
      where: { id: streamId },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}


