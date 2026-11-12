import { useEffect, useId, useRef, useState } from "react";

let youtubeApiPromise;

const loadYouTubeApi = () => {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        youtubeApiPromise = null;
        reject(new Error("Unable to load the YouTube player."));
      };

      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        resolve(window.YT);
      };

      document.head.appendChild(script);
    });
  }

  return youtubeApiPromise;
};

const getYouTubeVideoId = (videoUrl) => {
  try {
    const url = new URL(videoUrl);
    const hostname = url.hostname.toLowerCase();

    if (hostname === "youtu.be") {
      return url.pathname.slice(1).split("/")[0] || null;
    }

    if (
      ![
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtube-nocookie.com",
        "www.youtube-nocookie.com",
      ].includes(hostname)
    ) {
      return null;
    }

    if (url.pathname === "/watch") {
      return url.searchParams.get("v");
    }

    return url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null;
  } catch {
    return null;
  }
};

const LessonVideo = ({ videoUrl, onEnded }) => {
  const playerId = useId().replaceAll(":", "");
  const onEndedRef = useRef(onEnded);
  const [playerError, setPlayerError] = useState("");

  const youtubeVideoId = getYouTubeVideoId(videoUrl);
  let directVideo = false;

  try {
    directVideo = /\.(mp4|webm|ogg)$/i.test(new URL(videoUrl).pathname);
  } catch {
    directVideo = false;
  }

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    if (!youtubeVideoId) return undefined;

    let player;
    let cancelled = false;

    loadYouTubeApi()
      .then((youtube) => {
        if (cancelled) return;

        player = new youtube.Player(playerId, {
          videoId: youtubeVideoId,
          playerVars: {
            origin: window.location.origin,
            rel: 0,
          },
          events: {
            onStateChange: (event) => {
              if (event.data === youtube.PlayerState.ENDED) {
                onEndedRef.current();
              }
            },
            onError: () => {
              setPlayerError("This video could not be played.");
            },
          },
        });
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("YouTube player setup failed:", error);
          setPlayerError("Unable to load the video player. Please try again.");
        }
      });

    return () => {
      cancelled = true;
      player?.destroy();
    };
  }, [playerId, youtubeVideoId]);

  return (
    <div className="mt-6">
      {youtubeVideoId ? (
        <div className="aspect-video overflow-hidden rounded-xl bg-black">
          <div id={playerId} className="h-full w-full" />
        </div>
      ) : directVideo ? (
        <video
          className="aspect-video w-full rounded-xl bg-black"
          controls
          playsInline
          onEnded={onEnded}
          onError={() => setPlayerError("This video could not be played.")}
        >
          <source src={videoUrl} />
          Your browser does not support embedded video playback.
        </video>
      ) : (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          This video link cannot be played in the course player. Use a YouTube
          link or a direct MP4, WebM, or Ogg video URL.
        </p>
      )}
      {playerError && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {playerError}
        </p>
      )}
    </div>
  );
};

export default LessonVideo;
