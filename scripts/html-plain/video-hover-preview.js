// GooseUI Video Hover Preview: muted preview on hover/focus, full playback with sound on click,
// custom play/mute/captions/seek controls, one video at a time, pauses off screen. The English
// captions (the site's public/demo/video-hover-preview/*.en.vtt) are embedded below and attached
// as same-origin Blob tracks, so neither the video nor the captions need CORS.
{
  const CAPTIONS = {
    "louise-brosnan": `WEBVTT

00:00:00.050 --> 00:00:03.800
And so, in an industry
that's constantly changing,

00:00:04.100 --> 00:00:07.300
I think it's very important
to keep training yourself as well.

00:00:07.450 --> 00:00:10.500
So education for that is key.
`,
    "toni-aarniviita": `WEBVTT

00:00:00.100 --> 00:00:03.000
Ingredients will change a bit.

00:00:03.200 --> 00:00:07.700
Maybe some more protein stuff
and vegetarian stuff.

00:00:08.000 --> 00:00:13.400
Then waste is going to be
more bigger thing,

00:00:14.100 --> 00:00:16.900
so try to minimize that
as much as possible.
`,
    "arto-huhtala": `WEBVTT

00:00:00.050 --> 00:00:05.000
You have to know
how to handle pressure.

00:00:05.650 --> 00:00:08.600
It's really important
because every day is different,

00:00:09.100 --> 00:00:12.300
so you need to cope
with the pressure

00:00:12.500 --> 00:00:15.900
and different situations
like special diets.
`,
  }

  const attachCaptions = (video) => {
    const text = CAPTIONS[video.dataset.captions]
    if (!text) return null
    const track = document.createElement("track")
    track.kind = "captions"
    track.srclang = "en"
    track.label = "English"
    track.default = true
    track.src = URL.createObjectURL(new Blob([text], { type: "text/vtt" }))
    video.append(track)
    return track.track
  }

  let current = null
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)")

  for (const card of document.querySelectorAll(".goose-video-hover-preview__card")) {
    const video = card.querySelector(".goose-video-hover-preview__video")
    const playArea = card.querySelector(".goose-video-hover-preview__play-area")
    const pauseButton = card.querySelector('[data-action="pause"]')
    const muteButton = card.querySelector('[data-action="mute"]')
    const captionsButton = card.querySelector('[data-action="captions"]')
    const seek = card.querySelector(".goose-video-hover-preview__seek")
    const track = attachCaptions(video)
    let captionsOn = true

    const setMode = (mode) => { card.dataset.mode = mode }
    const showCaptions = () => {
      if (track) track.mode = captionsOn ? "showing" : "hidden"
    }

    const reset = () => {
      video.pause()
      video.muted = true
      if (video.readyState > 0) video.currentTime = 0
      setMode("idle")
      if (current === reset) current = null
    }

    const claim = () => {
      if (current && current !== reset) current()
      current = reset
    }

    const preview = () => {
      if (reduced.matches || card.dataset.mode !== "idle") return
      claim()
      video.muted = true
      video.loop = true
      setMode("preview")
      showCaptions()
      video.play().catch(() => setMode("idle"))
    }

    const leavePreview = () => {
      if (card.dataset.mode === "preview") reset()
    }

    card.addEventListener("pointerenter", () => { if (finePointer.matches) preview() })
    card.addEventListener("pointerleave", leavePreview)
    playArea.addEventListener("focus", () => { if (playArea.matches(":focus-visible")) preview() })
    playArea.addEventListener("blur", leavePreview)

    playArea.addEventListener("click", () => {
      claim()
      video.loop = false
      video.currentTime = 0
      video.muted = false
      setMode("playing")
      showCaptions()
      video.play().catch(() => {})
      pauseButton.focus()
    })

    pauseButton.addEventListener("click", () => {
      if (video.paused) video.play().catch(() => {})
      else video.pause()
    })
    muteButton.addEventListener("click", () => { video.muted = !video.muted })
    captionsButton.addEventListener("click", () => {
      captionsOn = !captionsOn
      captionsButton.setAttribute("aria-pressed", String(captionsOn))
      showCaptions()
    })

    seek.addEventListener("input", () => {
      if (Number.isFinite(video.duration)) video.currentTime = (seek.valueAsNumber / 100) * video.duration
      seek.style.setProperty("--value", `${seek.value}%`)
    })

    const sync = () => {
      pauseButton.toggleAttribute("data-paused", video.paused)
      pauseButton.setAttribute("aria-label", video.paused ? "Play" : "Pause")
      muteButton.toggleAttribute("data-muted", video.muted)
      muteButton.setAttribute("aria-label", video.muted ? "Unmute" : "Mute")
    }
    video.addEventListener("play", sync)
    video.addEventListener("pause", sync)
    video.addEventListener("volumechange", sync)
    video.addEventListener("timeupdate", () => {
      if (!Number.isFinite(video.duration) || video.duration === 0) return
      const percent = (video.currentTime / video.duration) * 100
      seek.value = String(percent)
      seek.style.setProperty("--value", `${percent.toFixed(2)}%`)
      seek.setAttribute("aria-valuetext", `${Math.floor(video.currentTime)} of ${Math.floor(video.duration)} seconds`)
    })
    video.addEventListener("ended", () => {
      const hadFocus = card.contains(document.activeElement)
      reset()
      if (hadFocus) playArea.focus({ preventScroll: true })
    })

    card.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && card.dataset.mode === "playing") {
        reset()
        playArea.focus()
      }
    })

    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return
      if (card.dataset.mode === "preview") reset()
      else video.pause()
    }, { threshold: 0.1 }).observe(card)

    showCaptions()
    sync()
  }
}
