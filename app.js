import { canva } from "https://sdk.canva.com/js/sdk.js";

const BADGE_WIDTH = 1004;
const BADGE_HEIGHT = 650;
const BADGES_PER_PAGE = 8;
const COLS = 2;

document.getElementById("generateBtn").addEventListener("click", async () => {
  const file = document.getElementById("csvInput").files[0];
  const baseUrl = document.getElementById("baseUrl").value.trim();
  const status = document.getElementById("status");

  if (!file || !baseUrl) {
    status.textContent = "Please upload a CSV and enter a base URL.";
    return;
  }

  Papa.parse(file, {
    header: true,
    complete: async (results) => {
      const rows = results.data;
      status.textContent = "Generating badges…";

      let index = 0;

      for (const row of rows) {
        const name = row.name;
        const id = row.id;

        if (!name || !id) continue;

        const qrData = `${baseUrl}?id=${encodeURIComponent(id)}`;
        const qrUrl = await QRCode.toDataURL(qrData, { width: 300 });

        await placeBadgeOnGrid(name, qrUrl, index);
        index++;
      }

      status.textContent = "All badges created in Canva.";
    }
  });
});

async function placeBadgeOnGrid(name, qrUrl, index) {
  const pageIndex = Math.floor(index / BADGES_PER_PAGE);
  const positionOnPage = index % BADGES_PER_PAGE;

  const row = Math.floor(positionOnPage / COLS);
  const col = positionOnPage % COLS;

  let pages = await canva.design.getPages();
  if (pages.length <= pageIndex) {
    await canva.design.addPage();
    pages = await canva.design.getPages();
  }

  await canva.design.setCurrentPage(pages[pageIndex].id);

  const x = col * BADGE_WIDTH;
  const y = row * BADGE_HEIGHT;

  await canva.design.insertText({
    text: name,
    fontSize: 48,
    x: x + 100,
    y: y + 50,
    width: BADGE_WIDTH - 200,
    height: 100
  });

  await canva.design.insertElement({
    type: "image",
    url: qrUrl,
    x: x + (BADGE_WIDTH / 2) - 150,
    y: y + 200,
    width: 300,
    height: 300
  });
}
