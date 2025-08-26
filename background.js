// Listen for the user clicking the extension's action icon
chrome.action.onClicked.addListener((tab) => {
  // Open the side panel in the current window
  chrome.sidePanel.open({ windowId: tab.windowId });
});
