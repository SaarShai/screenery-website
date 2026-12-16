// Recreate Google tag commands in the isolated measurement document.
window.dataLayer = [];
window.screeneryCommand = function (serialized) {
  function gtag() {
    window.dataLayer.push(arguments);
  }
  const args = JSON.parse(serialized);
  if (args[0] === "js") args[1] = new Date();
  gtag(...args);
};
