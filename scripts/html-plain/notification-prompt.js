// GooseUI Notification Prompt: Allow calls the real Notification.requestPermission() and shows
// a test notification once granted; Not now / Got it / Close hide the card (it animates out in
// CSS) and focus moves to "Show again". The demo always shows the cards, whatever the browser
// permission is, and prints that permission below the first one.
const demo = document.querySelector(".goose-notification-prompt-demo")
const status = demo.querySelector(".goose-notification-prompt-demo__status")
const permissionOut = demo.querySelector("[data-np-permission]")
const supported = "Notification" in window

function readPermission() {
  permissionOut.textContent = supported ? Notification.permission : "unsupported"
}

function hide(prompt, message) {
  prompt.dataset.open = "false"
  status.textContent = message
  prompt.closest(".goose-notification-prompt-demo__case").querySelector('[data-np="replay"]').focus()
}

async function enable(prompt, button) {
  if (!supported) {
    hide(prompt, "This browser does not support notifications")
    return
  }
  button.disabled = true
  try {
    const result = await Notification.requestPermission()
    readPermission()
    if (result === "granted") {
      let message = "Permission granted"
      try {
        new Notification("GooseUI", { body: "Notifications are on. This is a test message." })
      } catch {
        message = "Permission granted, but this browser cannot show a test message"
      }
      hide(prompt, message)
    } else if (result === "denied") {
      hide(prompt, "The browser blocked notifications")
    } else {
      status.textContent = "No answer yet. You can ask again"
    }
  } finally {
    button.disabled = false
  }
}

demo.addEventListener("click", (event) => {
  const button = event.target.closest("[data-np]")
  if (!button) return
  const action = button.dataset.np
  const caseEl = button.closest(".goose-notification-prompt-demo__case")
  const prompt = caseEl.querySelector(".goose-notification-prompt")

  if (action === "enable") enable(prompt, button)
  else if (action === "dismiss") {
    hide(prompt, prompt.dataset.mode === "denied" ? "Hint closed" : "Dismissed. A real app stays quiet for 7 days")
  } else if (action === "replay") {
    prompt.dataset.open = "true"
    status.textContent = ""
    prompt.querySelector(".goose-notification-prompt__button").focus()
  }
})

readPermission()
if (supported && navigator.permissions?.query) {
  navigator.permissions
    .query({ name: "notifications" })
    .then((state) => state.addEventListener("change", readPermission))
    .catch(() => {})
}
