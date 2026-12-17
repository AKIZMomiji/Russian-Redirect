const button = document.querySelector("#spin-button");
const status = document.querySelector("#status");

function parseUrls(text) {
  const lines = text.split(/\r?\n/);
  const urls = [];
  const invalidLines = [];

  lines.forEach((line, index) => {
    const value = line.trim();
    if (!value || value.startsWith("#")) return;

    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
        invalidLines.push(index + 1);
        return;
      }
      urls.push(url.href);
    } catch {
      invalidLines.push(index + 1);
    }
  });

  if (invalidLines.length) {
    throw new Error(`urls.txt の ${invalidLines.join(", ")} 行目が有効なURLではありません。`);
  }
  if (!urls.length) {
    throw new Error("urls.txt にURLがありません。1行に1つずつ記入してください。");
  }

  return urls;
}

async function loadUrls() {
  try {
    const response = await fetch("./urls.txt", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`urls.txt を読み込めませんでした (HTTP ${response.status})。`);
    }

    const urls = parseUrls(await response.text());
    status.textContent = `${urls.length} 件の行き先を読み込みました`;
    button.disabled = false;
    button.addEventListener("click", () => {
      const destination = urls[Math.floor(Math.random() * urls.length)];
      window.location.assign(destination);
    });
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "URLの読み込みに失敗しました。";
    status.classList.add("is-error");
  }
}

loadUrls();
