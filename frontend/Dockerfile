FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install && \
    npm install @react-oauth/google@latest && \
    npm install jwt-decode && \
    npm install tailwindcss @tailwindcss/vite && \
    npm install @tabler/icons-react

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 5173

CMD ["nginx", "-g", "daemon off;"]