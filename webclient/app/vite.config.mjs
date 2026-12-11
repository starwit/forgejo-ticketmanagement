import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({command}) => {
    if (command === "serve") {
        return {
            plugins: [react()],
            base: "/forgejo-ticketmanagement/",
            server: {
                proxy: {
                    "/forgejo-ticketmanagement/api": "http://localhost:8086"
                }
            }
        };
    } else {
        return {
            plugins: [react()],
            base: "./"
        };
    }
});
