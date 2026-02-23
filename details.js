const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));

const detailsEl = document.getElementById("details");

detailsEl.innerHTML = "<p>Loading product...</p>";

fetch("./data.json")
  .then((res) => res.json())
  .then((data) => {
    const product = data.products.find((p) => p.id === id);

    if (!product) {
      detailsEl.innerHTML = "<p>Product not found.</p>";
      return;
    }

    const imagesHTML = (product.images ?? [])
      .map((img) => `<img src="${img}" class="thumb" />`)
      .join("");

    const reviewsHTML = (product.reviews ?? [])
      .map(
        (r) => `
        <div class="review">
          <p class="review-rating">⭐ ${r.rating}</p>
          <p class="review-comment">${r.comment}</p>
          <p class="reviewer">— ${r.reviewerName}</p>
        </div>
      `,
      )
      .join("");

    detailsEl.innerHTML = `
      <div class="details-container">

        <div class="gallery">
          <img src="${product.images[0]}" class="main-image" />
          <div class="thumb-row">${imagesHTML}</div>
        </div>

        <div class="info">
          <h1>${product.title}</h1>
          <p class="price">₹ ${product.price}</p>

          <p><b>Brand:</b> ${product.brand}</p>
          <p><b>Category:</b> ${product.category}</p>
          <p><b>Stock:</b> ${product.stock}</p>
          <p><b>Availability:</b> ${product.availabilityStatus}</p>

          <p class="description">${product.description}</p>

          <div class="tags">
            ${(product.tags ?? []).map((t) => `<span>${t}</span>`).join("")}
          </div>
        </div>

      </div>

      <div class="reviews-section">
        <h2>Customer Reviews</h2>
        ${reviewsHTML || "<p>No reviews yet.</p>"}
      </div>
    `;

    document.querySelectorAll(".thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        document.querySelector(".main-image").src = thumb.src;
      });
    });
  })
  .catch((err) => {
    detailsEl.innerHTML = "<p>Failed to load data.</p>";
    console.error(err);
  });

