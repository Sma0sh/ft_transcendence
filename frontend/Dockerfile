FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install && \
    npm install @react-oauth/google@latest && \
    npm install jwt-decode

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]