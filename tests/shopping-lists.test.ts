/**
 * Unit tests for the shopping-list overview (issue #5). No network.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { basketItem, formatBasket, formatShoppingLists } from "../src/auth-tools/cart.js";

describe("formatShoppingLists", () => {
  it("lists every list with its id and name", () => {
    const out = JSON.parse(
      formatShoppingLists([
        { shoppingListId: 11, shoppingListName: "Shopping list" },
        { shoppingListId: 22, shoppingListName: "Weekend" },
      ]),
    );
    assert.equal(out.count, 2);
    assert.deepEqual(out.lists, [
      { shoppingListId: 11, name: "Shopping list" },
      { shoppingListId: 22, name: "Weekend" },
    ]);
    assert.match(out.hint, /Several lists/);
  });

  it("says the default is used when there is one list", () => {
    const out = JSON.parse(formatShoppingLists([{ shoppingListId: 11, shoppingListName: "Shopping list" }]));
    assert.equal(out.count, 1);
    assert.match(out.hint, /One list/);
  });

  it("handles no lists and a missing response", () => {
    assert.equal(JSON.parse(formatShoppingLists([])).count, 0);
    assert.equal(JSON.parse(formatShoppingLists(null)).count, 0);
  });

  it("falls back to a plain name field", () => {
    const out = JSON.parse(formatShoppingLists([{ shoppingListId: 5, name: "Party" } as any]));
    assert.equal(out.lists[0].name, "Party");
  });
});

describe("formatBasket", () => {
  const basket = {
    shoppingListId: 7,
    name: "Shopping list",
    categories: [
      {
        id: 3,
        items: [
          { id: "100031987", type: "PRODUCT", quantity: 1, name: "Gruyère", note: "100g", ecomProductAvailability: "AVAILABLE" },
          { id: "4697", type: "CATEGORISED_TERM", quantity: 1, name: "Rüebli", note: "" },
        ],
      },
    ],
  };

  it("returns each item's name and note", () => {
    const out = JSON.parse(formatBasket(basket));
    assert.equal(out.itemCount, 2);
    assert.deepEqual(out.items[0], {
      productId: "100031987",
      type: "PRODUCT",
      name: "Gruyère",
      quantity: 1,
      note: "100g",
      availability: "AVAILABLE",
      categoryId: 3,
    });
  });

  it("leaves out an empty note", () => {
    const out = JSON.parse(formatBasket(basket));
    assert.equal(out.items[1].name, "Rüebli");
    assert.equal("note" in out.items[1], false);
  });
});

describe("basketItem", () => {
  it("is a product without a note by default, so Migros keeps the item's note", () => {
    assert.deepEqual(basketItem("100031987", 2), { id: "100031987", quantity: 2, type: "PRODUCT" });
  });

  it("carries a note, including an empty one that clears it", () => {
    assert.equal(basketItem("100031987", 1, { note: "200g" }).note, "200g");
    assert.equal(basketItem("100031987", 1, { note: "" }).note, "");
  });

  it("keeps the type of an item that isn't a product", () => {
    assert.equal(basketItem("4697", 1, { type: "CATEGORISED_TERM" }).type, "CATEGORISED_TERM");
  });
});
