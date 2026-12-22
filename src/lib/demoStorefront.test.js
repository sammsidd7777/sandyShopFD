import assert from "node:assert/strict";
import test from "node:test";
import { demoProducts, findDemoProduct, resolveStorefront } from "./demoStorefront.js";

test("uses a labeled local catalog when the API is empty or unavailable", () => {
  for (const storefront of [resolveStorefront(), resolveStorefront({ products: [] })]) {
    assert.equal(storefront.demoMode, true);
    assert.equal(storefront.products.length, 12);
    assert.ok(storefront.products.every((product) => product.demoPreview && product.isDemo));
    assert.ok(storefront.bestSellers.length > 0);
    assert.ok(storefront.banners.length > 0);
  }
});

test("keeps live products instead of replacing them with preview data", () => {
  const liveProduct = { _id: "live-product", productName: "Live item", productPrice: 100 };
  const storefront = resolveStorefront({ products: [liveProduct] });

  assert.equal(storefront.demoMode, false);
  assert.deepEqual(storefront.products, [liveProduct]);
});

test("resolves preview product routes locally", () => {
  assert.equal(findDemoProduct(demoProducts[0]._id), demoProducts[0]);
  assert.equal(findDemoProduct("missing-product"), undefined);
});
