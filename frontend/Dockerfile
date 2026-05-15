FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install
RUN npm install @react-oauth/google@latest
RUN npm install jwt-decode
run npm install tailwindcss @tailwindcss/vite

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]