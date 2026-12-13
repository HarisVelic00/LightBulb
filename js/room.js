const room = (() => {
  const params = new URLSearchParams(location.search);
  let id = params.get("room");
  if (!/^[a-z0-9]{8,32}$/i.test(id || "")) {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    id = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("");
    params.set("room", id);
    history.replaceState(null, "", "?" + params);
  }
  return id;
})();

function otherPage(file) {
  const url = new URL(file, location.href);
  url.search = location.search;
  return url.href;
}

function setupLinks(file) {
  const href = otherPage(file);
  document.getElementById("other").href = href;

  const box = document.getElementById("share");
  if (!location.protocol.startsWith("http") || sync.demo) {
    box.className = "share";
    box.textContent = sync.demo
      ? "Demo mode only works between tabs in this browser."
      : "To use another device, put these files on a web host such as GitHub Pages (see the README). A page opened from a file has no link to share.";
    return;
  }
  const field = document.getElementById("share-url");
  field.value = href;
  document.getElementById("copy").addEventListener("click", async () => {
    field.select();
    try {
      await navigator.clipboard.writeText(href);
    } catch {
      document.execCommand("copy");
    }
    document.getElementById("copy").textContent = "Copied";
    setTimeout(
      () => (document.getElementById("copy").textContent = "Copy"),
      1500,
    );
  });
}
