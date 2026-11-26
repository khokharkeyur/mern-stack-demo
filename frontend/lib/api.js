import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  timeout: 10000,
});

export const userApi = {
  register: async (values) => (await api.post("/users/register", values)).data,
  login: async (values) => (await api.post("/users/login", values)).data,
};

export const productApi = {
  list: async ({ signal } = {}) => (await api.get("/products", { signal })).data.products,
  get: async (id) => (await api.get(`/products/${id}`)).data.product,
  create: async (values) => (await api.post("/products", values)).data.product,
  update: async (id, values) => (await api.put(`/products/${id}`, values)).data.product,
  remove: async (id) => { await api.delete(`/products/${id}`); },
};

export function apiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (typeof error.response?.data?.message === "string") return error.response.data.message;
    if (error.code === "ECONNABORTED") return "The request timed out. Try again.";
    if (!error.response) return "Could not reach the API. Check that the backend is running.";
  }
  return "Something went wrong. Try again.";
}
