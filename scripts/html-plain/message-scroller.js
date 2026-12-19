// GooseUI Message Scroller: follows new content while the reader is at the bottom (within
// 1.5rem), otherwise keeps the first visible message where it was when content is added
// above, below or grows. Jumps (to the latest or to one message) are eased and stop as soon
// as the reader scrolls by wheel, pointer or keyboard. ResizeObserver and MutationObserver
// catch every change, so any code can add messages.
for (const root of document.querySelectorAll(".goose-message-scroller")) {
  const viewport = root.querySelector(".goose-message-scroller__viewport")
  const content = root.querySelector(".goose-message-scroller__content")
  const status = root.querySelector(".goose-message-scroller__status")
  const jumpButton = root.querySelector('[data-action="latest"]')
  const threshold = () => parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.5
  let following = true
  let anchor = null
  let frame = 0
  let jumpFrame = 0

  const atBottom = () => viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= threshold()
  const messages = () => [...content.querySelectorAll("[data-message-id]")]
  const viewTop = () => viewport.getBoundingClientRect().top + viewport.clientTop

  function setPinned(pinned) {
    const text = pinned ? "Following new messages" : "Reading earlier messages"
    if (status.textContent !== text) status.textContent = text
    jumpButton.disabled = pinned
  }

  function capture() {
    const top = viewTop()
    const node = messages().find((item) => item.getBoundingClientRect().bottom > top)
    anchor = node ? { node, offset: node.getBoundingClientRect().top - top } : null
  }

  function onScroll() {
    const pinned = atBottom()
    setPinned(pinned)
    if (jumpFrame) return
    following = pinned
    capture()
  }

  function interrupt() {
    if (!jumpFrame) return
    cancelAnimationFrame(jumpFrame)
    jumpFrame = 0
    onScroll()
  }

  function measure() {
    frame = 0
    if (jumpFrame) return
    if (following) viewport.scrollTo({ top: viewport.scrollHeight, behavior: "instant" })
    else if (anchor && content.contains(anchor.node)) {
      const delta = anchor.node.getBoundingClientRect().top - viewTop() - anchor.offset
      if (delta) viewport.scrollTo({ top: viewport.scrollTop + delta, behavior: "instant" })
    }
    setPinned(atBottom())
    capture()
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure)
  }

  function jump(destination) {
    cancelAnimationFrame(jumpFrame)
    jumpFrame = 0
    const clamp = (top) => Math.max(0, Math.min(top, viewport.scrollHeight - viewport.clientHeight))
    const start = viewport.scrollTop
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce || Math.abs(clamp(destination()) - start) < 1) {
      viewport.scrollTo({ top: clamp(destination()), behavior: "instant" })
      onScroll()
      return
    }
    following = false
    const started = performance.now()
    const step = (now) => {
      const progress = Math.min(1, (now - started) / 360)
      const eased = 1 - (1 - progress) ** 3
      viewport.scrollTo({ top: start + (clamp(destination()) - start) * eased, behavior: "instant" })
      if (progress < 1) jumpFrame = requestAnimationFrame(step)
      else {
        jumpFrame = 0
        onScroll()
      }
    }
    jumpFrame = requestAnimationFrame(step)
  }

  const scrollToLatest = () => jump(() => viewport.scrollHeight)

  function scrollToMessage(id) {
    const target = messages().find((item) => item.dataset.messageId === id)
    if (!target) return
    jump(() => viewport.scrollTop + target.getBoundingClientRect().top - viewTop())
    target.setAttribute("data-target", "")
    setTimeout(() => target.removeAttribute("data-target"), 1200)
  }

  viewport.addEventListener("scroll", onScroll, { passive: true })
  viewport.addEventListener("wheel", interrupt, { passive: true })
  viewport.addEventListener("pointerdown", interrupt, { passive: true })
  viewport.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) interrupt()
  })
  const resize = new ResizeObserver(schedule)
  resize.observe(content)
  resize.observe(viewport)
  new MutationObserver(schedule).observe(content, { childList: true, subtree: true, characterData: true })

  viewport.scrollTo({ top: viewport.scrollHeight, behavior: "instant" })
  capture()
  setPinned(atBottom())

  // Demo controls
  const demo = root.closest(".goose-message-scroller-demo")
  const streamButton = demo.querySelector('[data-action="stream"]')
  let added = 0
  let older = 0

  const createMessage = (id, text) => {
    const item = document.createElement("div")
    item.className = "goose-message-scroller__message"
    item.dataset.messageId = id
    item.textContent = text
    return item
  }

  demo.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]")
    if (!button) return
    const action = button.dataset.action
    if (action === "add") content.append(createMessage(`new-${added++}`, "New message"))
    else if (action === "older") content.prepend(createMessage(`older-${older++}`, "Earlier message"))
    else if (action === "latest") scrollToLatest()
    else if (action === "goto") scrollToMessage(button.dataset.target)
    else if (action === "stream") {
      const target = messages().at(-1)
      if (!target) return
      const fragments = ["Continuing the reply.", "The text arrives in chunks.", "The chat follows it while you are at the bottom."]
      streamButton.disabled = true
      const timer = setInterval(() => {
        const next = fragments.shift()
        if (!next) {
          clearInterval(timer)
          streamButton.disabled = false
          return
        }
        target.textContent += ` ${next}`
      }, 180)
    }
  })
}
