import axios from "axios";

export const api = axios.create({
  baseURL: "http://192.168.18.213:3001", // Cambia a tu IP
  timeout: 5000,
});