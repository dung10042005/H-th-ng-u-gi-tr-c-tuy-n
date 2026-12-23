const auctionList = document.querySelector("#auction-list");
const auctionNotice = document.querySelector("#auctionNotice");
const emptyState = document.querySelector("#emptyState");
const money = value => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(Number(value || 0)) + " ₫";
const demoSellerId = "11111111-1111-4111-8111-111111111111";
const itemImages = {
  "11111111-1111-4111-8111-111111111101": "/images/dong-ho.jpg",
  "11111111-1111-4111-8111-111111111102": "/images/may-anh.jpg",
  "11111111-1111-4111-8111-111111111103": "/images/tai-nghe.jpg",
  "11111111-1111-4111-8111-111111111104": "/images/tranh-son-dau.jpg",
  "11111111-1111-4111-8111-111111111105": "/images/binh-gom.jpg",
  "11111111-1111-4111-8111-111111111106": "/images/xe-dap.jpg",
  "11111111-1111-4111-8111-111111111107": "/images/truyen-tranh.svg"
};
const fallbackImage = "/images/truyen-tranh.svg";

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function timeLeft(end) {
  const ms = new Date(end).getTime() - Date.now();
  if (!Number.isFinite(ms)) return "Chưa xác định thời gian";
  if (ms <= 0) return "Đã kết thúc";
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor(ms % 86400000 / 3600000);
  const minutes = Math.floor(ms % 3600000 / 60000);
  return days ? `Còn ${days} ngày ${hours} giờ` : `Còn ${hours} giờ ${minutes} phút`;
}

function statusLabel(auction) {
  const startsAt = auction.batDau ?? auction.startsAt;
  if (startsAt && new Date(startsAt).getTime() > Date.now()) return "Sắp bắt đầu";
  const status = auction.trangThai ?? auction.status;
  return status === "DangDienRa" ? "Đang diễn ra" : status === "DaKetThuc" ? "Đã kết thúc" : status ?? "Đang diễn ra";
}

function renderAuctions(items) {
  auctionList.replaceChildren();
  document.querySelector("#auctionCount").textContent = items.length;
  emptyState.hidden = items.length > 0;

  items.forEach((auction, index) => {
    const id = auction.id;
    const name = auction.tenSanPham ?? auction.productName ?? "Sản phẩm đấu giá";
    const currentPrice = auction.giaHienTai ?? auction.currentPrice ?? auction.giaKhoiDiem ?? auction.startingPrice ?? 0;
    const startingPrice = auction.giaKhoiDiem ?? auction.startingPrice ?? 0;
    const end = auction.ketThuc ?? auction.endsAt;
    const card = document.createElement("article");
    card.className = "auction-card";
    card.innerHTML = `<div class="product-art"><img src="${safe(itemImages[id] || fallbackImage)}" alt="${safe(name)}" loading="lazy"></div>
      <div class="product-content">
        <div class="product-meta"><span>PHIÊN #${String(index + 1).padStart(3, "0")}</span><span class="status">${safe(statusLabel(auction))}</span></div>
        <h3>${safe(name)}</h3>
        <p class="product-description">${safe(auction.moTa ?? auction.description ?? "")}</p>
        <div class="price-row"><div><span>Giá hiện tại</span><strong>${money(currentPrice)}</strong></div><div><span>Giá khởi điểm</span><strong>${money(startingPrice)}</strong></div></div>
        <div class="card-bottom"><span class="time-left">${safe(timeLeft(end))}</span><button class="bid-button" type="button">Đặt giá</button></div>
      </div>`;
    card.querySelector(".bid-button").addEventListener("click", () => openBidModal(auction));
    auctionList.appendChild(card);
  });
}

async function loadAuctions() {
  auctionNotice.textContent = "Đang tải phiên đấu giá...";
  auctionNotice.classList.remove("error");
  try {
    const response = await fetch("/api/auctions");
    if (!response.ok) throw new Error(`Không tải được danh sách (HTTP ${response.status}).`);
    const data = await response.json();
    renderAuctions(Array.isArray(data) ? data : []);
    auctionNotice.textContent = data.length ? "Danh sách phiên đấu giá mới nhất." : "Chưa có phiên đấu giá nào.";
  } catch (error) {
    auctionNotice.textContent = `Không kết nối được dịch vụ đấu giá. ${error.message}`;
    auctionNotice.classList.add("error");
    renderAuctions([]);
  }
}

function showModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function showLogin() {
  document.querySelector("#loginMessage").textContent = "";
  showModal("loginModal");
}

function openCreateModal() {
  document.querySelector("#createMessage").textContent = "";
  const now = new Date();
  const localInputValue = date => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  document.querySelector("#startTime").value = localInputValue(now);
  document.querySelector("#endTime").value = localInputValue(new Date(now.getTime() + 24 * 60 * 60 * 1000));
  showModal("createModal");
}

function closeCreateModal() {
  closeModal("createModal");
}

function closeBidModal() {
  closeModal("bidModal");
}

function openBidModal(auction) {
  const currentPrice = Number(auction.giaHienTai ?? auction.currentPrice ?? auction.giaKhoiDiem ?? auction.startingPrice ?? 0);
  const increment = Number(auction.buocGia ?? auction.minimumIncrement ?? 0);
  document.querySelector("#bidProductName").textContent = auction.tenSanPham ?? auction.productName ?? "Sản phẩm đấu giá";
  document.querySelector("#minimumBid").textContent = `Mức giá tối thiểu tiếp theo: ${money(currentPrice + increment)}`;
  document.querySelector("#bidAuctionId").value = auction.id;
  document.querySelector("#bidAmount").min = String(currentPrice + increment);
  document.querySelector("#bidAmount").value = String(currentPrice + increment);
  document.querySelector("#bidderName").value = localStorage.getItem("auctionBidderName") || "";
  document.querySelector("#bidMessage").textContent = "";
  showModal("bidModal");
}

window.showLogin = showLogin;
window.openCreateModal = openCreateModal;
window.closeModal = closeModal;
window.closeCreateModal = closeCreateModal;
window.closeBidModal = closeBidModal;
window.loadAuctions = loadAuctions;

document.querySelector("#loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.querySelector("#loginMessage");
  message.textContent = "Đang đăng nhập...";
  try {
    const response = await fetch("/api/users/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        email: document.querySelector("#loginEmail").value,
        password: document.querySelector("#loginPassword").value
      })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.thongBao || "Email hoặc mật khẩu không đúng.");
    message.textContent = body.thongBao || "Đăng nhập thành công.";
    localStorage.setItem("auctionBidderName", document.querySelector("#loginEmail").value);
  } catch (error) {
    message.textContent = error.message;
    message.classList.add("error");
  }
});

document.querySelector("#createAuctionForm").addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.querySelector("#createMessage");
  message.classList.remove("error");
  message.textContent = "Đang tạo phiên...";

  const startsAt = new Date(document.querySelector("#startTime").value);
  const endsAt = new Date(document.querySelector("#endTime").value);
  if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || startsAt < new Date(Date.now() - 60000) || endsAt <= startsAt) {
    message.textContent = "Thời gian kết thúc phải sau thời gian bắt đầu, và thời gian bắt đầu không được ở quá khứ.";
    message.classList.add("error");
    return;
  }

  try {
    const response = await fetch("/api/auctions", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        productName: document.querySelector("#title").value.trim(),
        description: document.querySelector("#description").value.trim(),
        sellerId: demoSellerId,
        startingPrice: Number(document.querySelector("#startingPrice").value),
        minimumIncrement: 50000,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString()
      })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.thongBao || `Tạo phiên thất bại (HTTP ${response.status}).`);
    closeCreateModal();
    event.currentTarget.reset();
    await loadAuctions();
    auctionNotice.textContent = "Đã tạo phiên đấu giá thành công.";
  } catch (error) {
    message.textContent = error.message;
    message.classList.add("error");
  }
});

document.querySelector("#bidForm").addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.querySelector("#bidMessage");
  message.classList.remove("error");
  message.textContent = "Đang gửi lượt trả giá...";
  const bidderName = document.querySelector("#bidderName").value.trim();

  try {
    const response = await fetch(`/api/auctions/${encodeURIComponent(document.querySelector("#bidAuctionId").value)}/bids`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        bidderId: crypto.randomUUID(),
        bidderName,
        amount: Number(document.querySelector("#bidAmount").value)
      })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.thongBao || `Đặt giá thất bại (HTTP ${response.status}).`);
    localStorage.setItem("auctionBidderName", bidderName);
    closeBidModal();
    await loadAuctions();
    auctionNotice.textContent = body.thongBao || "Đặt giá thành công.";
  } catch (error) {
    message.textContent = error.message;
    message.classList.add("error");
  }
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal.id);
  });
});

loadAuctions();
