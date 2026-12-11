const propertyList = document.querySelector("#property-list");
const propertyDetail = document.querySelector("#property-detail");
const pageMessage = document.querySelector("#page-message");
const form = document.querySelector("#contact-form");
const formMessage = document.querySelector("#form-message");

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatPrice(price) {
  if (price === null || price === undefined) return "Liên lạc để biết giá";
  return new Intl.NumberFormat("vi-VN").format(price) + " đ";
}

function makeImage(image) {
  const element = document.createElement("img");
  element.className = "property-image";
  element.src = image.src;
  element.alt = image.alt;
  element.loading = "lazy";
  return element;
}

function renderCard(property) {
  const card = makeElement("article", "property-card");
  const link = makeElement("a");
  link.href = `/?id=${encodeURIComponent(property.id)}`;

  if (property.images.length > 0) {
    const cover = property.images.find((image) => image.cover) ?? property.images[0];
    link.append(makeImage(cover));
  } else {
    link.append(makeElement("div", "property-image-placeholder", "Chưa có ảnh"));
  }

  const copy = makeElement("div", "card-copy");
  copy.append(makeElement("h2", "", property.title));
  copy.append(makeElement("p", "card-meta", property.type === "land" ? "Đất" : "Nhà"));
  copy.append(makeElement("p", "property-location", property.location.public_label));
  copy.append(makeElement("p", "price", formatPrice(property.price_vnd)));
  link.append(copy);
  card.append(link);
  return card;
}

function renderDetail(property) {
  propertyDetail.replaceChildren();
  const back = makeElement("a", "back-link", "← Quay lại danh sách");
  back.href = "/";
  propertyDetail.append(back);

  const card = makeElement("article", "property-detail-card");
  if (property.images.length > 0) {
    const gallery = makeElement("div", "detail-gallery");
    property.images.forEach((image) => gallery.append(makeImage(image)));
    card.append(gallery);
  }

  const copy = makeElement("div", "detail-copy");
  copy.append(makeElement("p", "eyebrow", property.type === "land" ? "ĐẤT" : "NHÀ"));
  copy.append(makeElement("h1", "", property.title));
  copy.append(makeElement("p", "property-location", property.location.public_label));

  const facts = [];
  if (property.land_area_m2 !== null && property.land_area_m2 !== undefined) {
    facts.push(`Diện tích đất: ${property.land_area_m2} m²`);
  }
  if (property.status === "sold") facts.push("Trạng thái: Đã bán");
  if (property.status === "reserved") facts.push("Trạng thái: Đang giữ chỗ");
  copy.append(makeElement("p", "card-meta", facts.join(" · ")));
  copy.append(makeElement("p", "price", formatPrice(property.price_vnd)));
  copy.append(makeElement("p", "", property.description));

  const detailFields = property.type === "land"
    ? [
        ["frontage_m", "Mặt tiền", " m"],
        ["depth_m", "Chiều sâu", " m"],
      ]
    : [
        ["floors", "Số tầng", ""],
        ["bedrooms", "Phòng ngủ", ""],
        ["bathrooms", "Phòng tắm", ""],
        ["construction_area_m2", "Diện tích xây dựng", " m²"],
        ["total_floor_area_m2", "Tổng diện tích sàn", " m²"],
      ];
  const detailValues = property.type === "land" ? property.land_details : property.house_details;
  const specifications = makeElement("dl", "specifications");

  for (const [field, label, unit] of detailFields) {
    const value = detailValues?.[field];
    if (typeof value !== "number") continue;
    const entry = makeElement("div");
    entry.append(makeElement("dt", "", label));
    entry.append(makeElement("dd", "", `${value}${unit}`));
    specifications.append(entry);
  }

  if (specifications.childElementCount > 0) copy.append(specifications);

  if (property.highlights.length > 0) {
    const list = makeElement("ul");
    property.highlights.forEach((highlight) => {
      list.append(makeElement("li", "", highlight));
    });
    copy.append(list);
  }

  card.append(copy);
  propertyDetail.append(card);
}

async function loadProperties() {
  const response = await fetch("/api/properties");
  if (!response.ok) throw new Error("Không tải được danh sách bất động sản.");
  return response.json();
}

async function renderPage() {
  try {
    const properties = await loadProperties();
    const propertyId = new URLSearchParams(window.location.search).get("id");

    if (propertyId) {
      const propertyResponse = await fetch(`/api/properties/${encodeURIComponent(propertyId)}`);
      if (!propertyResponse.ok) {
        pageMessage.textContent = "Không tìm thấy tin này hoặc tin chưa được công khai.";
        return;
      }
      renderDetail(await propertyResponse.json());
      propertyList.hidden = true;
      return;
    }

    propertyList.replaceChildren();
    if (properties.length === 0) {
      pageMessage.textContent = "Chưa có tin được công khai. Hãy cập nhật JSON bằng dữ liệu đã xác minh.";
      return;
    }

    properties.forEach((property) => propertyList.append(renderCard(property)));
  } catch {
    pageMessage.textContent = "Không tải được nội dung. Vui lòng thử tải lại trang.";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector("button[type=submit]");
  const formData = new FormData(form);
  const payload = {
    name: formData.get("name") || null,
    contact_method: formData.get("contact_method"),
    contact_value: formData.get("contact_value"),
    message: formData.get("message"),
    consent: formData.get("consent") === "on",
  };

  submitButton.disabled = true;
  formMessage.textContent = "Đang gửi...";

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    formMessage.textContent = result.message || "Chưa thể gửi yêu cầu.";
  } catch {
    formMessage.textContent = "Không kết nối được. Chưa có xác nhận rằng yêu cầu đã được lưu.";
  } finally {
    submitButton.disabled = false;
  }
});

renderPage();
