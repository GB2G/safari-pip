// Toolbar button and keyboard shortcut both ask the page to toggle PiP.
// The message goes to every frame; only the frame that owns the best video acts.
async function toggle(tab) {
  if (!tab || tab.id === undefined) return;
  try {
    await browser.tabs.sendMessage(tab.id, { type: "toggle-pip" });
  } catch (e) {
    // No content script on this page (e.g. a Safari internal page).
  }
}

browser.action.onClicked.addListener(toggle);

browser.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-pip") return;
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  toggle(tab);
});
