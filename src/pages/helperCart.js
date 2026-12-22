import { apiRequest } from "../lib/api";
import toast from "react-hot-toast";

export async function handleAddToCart(productId) {
  try {
    await apiRequest("/cart/items", { method: "POST", body: { productId } });
    toast.success("Added to your bag");
    return true;
  } catch (error) {
    toast.error(error.message);
    return false;
  }
}

export async function handleAddToWish(productId) {
  try {
    await apiRequest("/wish/items", { method: "POST", body: { productId } });
    toast.success("Added to your wishlist");
    return true;
  } catch (error) {
    toast.error(error.message);
    return false;
  }
}
