import { spawn } from "child_process";
import fs from "fs";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9556;
const userDataDir = process.env.TEMP + "\\chrome-footer-cdp";
const outputFile = process.argv[2] || "C:\\Users\\Aarushi Sachdeva\\.gemini\\antigravity\\brain\\87b066eb-feac-46ec-bfd7-debbf79d2e37\\footer_bottom.png";

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "http://localhost:3000",
  ],
  { stdio: "ignore" }
);

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getWsUrl() {
  for (let i = 0; i < 25; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const page = tabs.find((t) => t.type === "page");
      if (page && page.webSocketDebuggerUrl) {
        return page.webSocketDebuggerUrl;
      }
    } catch (e) {}
    await wait(250);
  }
  return null;
}

async function run() {
  const wsUrl = await getWsUrl();
  if (!wsUrl) {
    console.error("Could not get wsUrl");
    chrome.kill();
    process.exit(1);
  }

  const ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    ws.send(JSON.stringify({ id: 1, method: "Page.enable" }));
    ws.send(JSON.stringify({ id: 2, method: "Runtime.enable" }));
    ws.send(
      JSON.stringify({
        id: 3,
        method: "Emulation.setDeviceMetricsOverride",
        params: {
          width: 1440,
          height: 900,
          deviceScaleFactor: 1,
          mobile: false,
        },
      })
    );

    // Scroll to absolute bottom
    setTimeout(() => {
      ws.send(
        JSON.stringify({
          id: 4,
          method: "Runtime.evaluate",
          params: {
            expression: `window.scrollTo(0, document.body.scrollHeight); window.dispatchEvent(new Event('scroll')); document.body.scrollHeight`,
          },
        })
      );

      setTimeout(() => {
        ws.send(
          JSON.stringify({
            id: 5,
            method: "Page.captureScreenshot",
            params: { format: "png" },
          })
        );
      }, 1200);
    }, 1500);
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id === 5 && data.result?.data) {
      const buffer = Buffer.from(data.result.data, "base64");
      fs.writeFileSync(outputFile, buffer);
      console.log(`Saved footer screenshot (${buffer.length} bytes)`);
      ws.close();
      chrome.kill();
      process.exit(0);
    }
  };

  setTimeout(() => {
    console.error("Timed out");
    ws.close();
    chrome.kill();
    process.exit(1);
  }, 14000);
}

run();
